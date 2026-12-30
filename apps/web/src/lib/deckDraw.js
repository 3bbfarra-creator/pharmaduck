/* Quack's presentations drawn in the site's own look (owner, 2026-12-21: «البرزنتيشن طلع بدائي ومش مرتب، حتى الخط مش
   زي الموقع»). Every slide is drawn here on a 1920×1080 canvas with Readex Pro, the site's colours, glow and «لمعة»,
   lucide line icons, and a layout per slide (list, cards, steps, compare, key; lib/duckDeck.js LAYS), so it looks the
   same on every phone and computer: a PowerPoint on a phone has no Readex Pro and scrambles a line that mixes Arabic
   and English, a canvas has neither problem. Out of it: previews for the card, a PDF (pdf-lib) and a PowerPoint of
   pictures with the speaker notes (pptxgenjs). The editable PowerPoint is lib/deckPptx.js: a change to a design here goes there too. */
import { createElement } from 'react';
import { ltrBits } from '@/lib/ltr';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Pill, FlaskConical, HeartPulse, Brain, Bone, Droplets, Microscope, Stethoscope, Syringe, ShieldCheck, TriangleAlert,
  Activity, Dna, Leaf, Baby, User, Users, Target, Lightbulb, BookOpen, ClipboardList, Search, Atom, Thermometer, Wind,
  Utensils, Factory, Cigarette, Scale, Clock, CircleCheck, CircleX, TrendingUp, TrendingDown, Zap, Eye, Sparkles, Bug,
  Hospital, TestTube, ChartColumn, Skull, Biohazard, Gauge, Layers, Check, Sun, Hand,
} from 'lucide-react';
import { keptOf, refsOf, refPages, pOf, fileName } from '@/lib/duckDeck';
import { desOf } from '@/lib/duckDesigns';

export const ICONS = {
  pill: Pill, flask: FlaskConical, heart: HeartPulse, brain: Brain, bone: Bone, drop: Droplets, micro: Microscope,
  steth: Stethoscope, syringe: Syringe, shield: ShieldCheck, alert: TriangleAlert, pulse: Activity, dna: Dna, leaf: Leaf,
  baby: Baby, user: User, users: Users, target: Target, idea: Lightbulb, book: BookOpen, list: ClipboardList,
  search: Search, atom: Atom, temp: Thermometer, lungs: Wind, food: Utensils, factory: Factory, smoke: Cigarette,
  scale: Scale, clock: Clock, check: CircleCheck, no: CircleX, up: TrendingUp, down: TrendingDown, zap: Zap, eye: Eye,
  spark: Sparkles, bug: Bug, hosp: Hospital, test: TestTube, chart: ChartColumn, tox: Skull, hazard: Biohazard,
  gauge: Gauge, layers: Layers, sun: Sun, hand: Hand,
};
const TICK = Check;

// the site's three themes (index.css): background, glow, text, and the «لمعة» of buttons
export const LOOKS = {
  duck: {
    bg: ['#07120D', '#0C1A13'], glow: '52,211,153', glow2: '163,230,53', text: '#FFFFFF', muted: 'rgba(255,255,255,.70)',
    faint: 'rgba(255,255,255,.46)', glass: 'rgba(255,255,255,.05)', glass2: 'rgba(255,255,255,.085)', line: 'rgba(255,255,255,.11)',
    accent: '#34D399', accent2: '#A3E635', shine: ['#0E8F66', '#34D399', '#D1FAE5', '#34D399', '#0E8F66'], ink: '#06110C', edge: 'rgba(220,255,240,.45)',
  },
  light: {
    bg: ['#FFFFFF', '#EEF8F2'], glow: '52,211,153', glow2: '16,185,129', text: '#0B2A1C', muted: 'rgba(11,42,28,.72)',
    faint: 'rgba(11,42,28,.5)', glass: 'rgba(4,120,87,.045)', glass2: 'rgba(4,120,87,.08)', line: 'rgba(4,120,87,.16)',
    accent: '#047857', accent2: '#0E9F6E', shine: ['#035A41', '#047857', '#34B98A', '#047857', '#035A41'], ink: '#FFFFFF', edge: 'rgba(200,255,230,.35)',
  },
  dusk: {
    bg: ['#150C22', '#1F1331'], glow: '217,167,62', glow2: '244,143,184', text: '#FFFFFF', muted: 'rgba(255,255,255,.72)',
    faint: 'rgba(255,255,255,.48)', glass: 'rgba(255,255,255,.05)', glass2: 'rgba(255,255,255,.085)', line: 'rgba(255,255,255,.12)',
    accent: '#D9A73E', accent2: '#F48FB8', shine: ['#8A5F14', '#C9962B', '#F4D985', '#C9962B', '#8A5F14'], ink: '#1A0F24', edge: 'rgba(255,240,200,.45)',
  },
  // more colours for presentations (owner, 2026-12-22: «ما يكونوا كلهم نفس الشكل»)
  sea: {
    bg: ['#071426', '#0D2340'], glow: '56,150,255', glow2: '34,211,238', text: '#FFFFFF', muted: 'rgba(255,255,255,.72)',
    faint: 'rgba(255,255,255,.48)', glass: 'rgba(255,255,255,.05)', glass2: 'rgba(255,255,255,.09)', line: 'rgba(255,255,255,.13)',
    accent: '#5CC8FF', accent2: '#5EEAD4', shine: ['#1565C0', '#38A3F5', '#C7ECFF', '#38A3F5', '#1565C0'], ink: '#04101F', edge: 'rgba(210,235,255,.45)',
  },
  sand: {
    bg: ['#FFFBF4', '#F6ECDC'], glow: '224,140,80', glow2: '214,170,90', text: '#33231A', muted: 'rgba(51,35,26,.74)',
    faint: 'rgba(51,35,26,.52)', glass: 'rgba(160,82,45,.05)', glass2: 'rgba(160,82,45,.09)', line: 'rgba(160,82,45,.2)',
    accent: '#A8481F', accent2: '#7A6A1E', shine: ['#8A3714', '#B5532A', '#C96A3C', '#B5532A', '#8A3714'], ink: '#FFFFFF', edge: 'rgba(255,225,200,.4)',
  },
  rose: {
    bg: ['#FFFFFF', '#FBEFF3'], glow: '225,90,140', glow2: '150,110,220', text: '#34121F', muted: 'rgba(52,18,31,.72)',
    faint: 'rgba(52,18,31,.5)', glass: 'rgba(157,29,82,.045)', glass2: 'rgba(157,29,82,.08)', line: 'rgba(157,29,82,.17)',
    accent: '#9D1D52', accent2: '#5B3A9C', shine: ['#7E1440', '#A32358', '#C04A7B', '#A32358', '#7E1440'], ink: '#FFFFFF', edge: 'rgba(255,215,230,.4)',
  },
};
export const lookOf = (k) => LOOKS[k === 'navy' ? 'dusk' : k] || LOOKS.duck;

const W = 1920, H = 1080, M = 110;
const FONT = '"Readex Pro", "Cairo", "Tajawal", system-ui, sans-serif';
const AR = /[\u0600-\u06FF]/;
// the family fit()/lines() draw with: Readex Pro, or a paper's own (lib/paperDraw.js sets Amiri while it draws, then
// puts it back)
let face = FONT;
export const setFace = (fam) => { face = fam || FONT; };
const f = (w, s) => `${w} ${Math.round(s)}px ${face}`;

/* ---- fonts, icons, pictures ---- */
let fontsOk = null;
export function loadFonts() {
  if (!fontsOk) {
    fontsOk = Promise.all([300, 400, 600, 700].map((w) => document.fonts.load(`${w} 40px "Readex Pro"`, 'عربي Abc 123')))
      .then(() => document.fonts.ready).catch(() => null);
  }
  return fontsOk;
}
const icons = new Map();
function iconImg(name, color, sw = 2) {
  const key = `${name}|${color}|${sw}`;
  if (icons.has(key)) return icons.get(key);
  const C = ICONS[name] || (name === 'tick' ? TICK : Sparkles);
  // lucide writes its own xmlns: a second one made the picture unreadable, and every icon's box empty (owner, 2026-12-23)
  const svg = renderToStaticMarkup(createElement(C, { size: 96, color, strokeWidth: sw }));
  const p = new Promise((ok) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => ok(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  icons.set(key, p);
  return p;
}
const pics = new Map();
function picImg(url) {
  if (!pics.has(url)) {
    pics.set(url, new Promise((ok) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => ok(im);
      im.onerror = () => ok(null);
      im.src = url;
    }));
  }
  return pics.get(url);
}

/* ---- text ---- */
function words(ctx, text, maxW) {
  const out = [];
  let line = '';
  // one word longer than the line: cut it, a link after its «/» or «-» when it can
  const cut = (w) => {
    let c = '';
    for (const ch of w) {
      if (c && ctx.measureText(c + ch).width > maxW) { const k = Math.max(c.lastIndexOf('/'), c.lastIndexOf('-')) + 1, at = k > c.length / 2 ? k : c.length; out.push(c.slice(0, at)); c = c.slice(at); }
      c += ch;
    }
    return c;
  };
  // a number stays with its unit: «1» was left at one line's end and «mg/mL» began the next
  String(text || '').split(/(?<!\d)\s+|(?<=\d)\s+(?!(?:mg|mcg|µg|g|kg|mL|L|units?|mmol|mEq|IU)(?![A-Za-z]))/).filter(Boolean).forEach((w) => {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width <= maxW) { line = t; return; }
    if (line) out.push(line);
    line = cut(w);
  });
  if (line) out.push(line);
  return out;
}
// the biggest size between max and min at which text fits w×h (in at most `rows` lines), and its lines
function fit(ctx, text, w, h, { max, min = 18, weight = 400, lh = 1.4, rows = 99 }) {
  ctx.textRendering = 'geometricPrecision';   // a line is shaped whole: word by word, Chrome gave «[4].» in English Arabic's diamond full stop
  // a long word is written smaller, never broken («bronchoconstrictio-n»); a link has its own places to break
  const long = String(text || '').split(/\s+/).filter((w) => /^[^/\d]{12,40}$/.test(w));
  for (let s = max; s >= min; s -= 2) {
    ctx.font = f(weight, s);
    if (long.some((x) => ctx.measureText(x).width > w)) continue;
    const ls = words(ctx, text, w);
    if (ls.length <= rows && ls.length * s * lh <= h) return { s, ls, lh };
  }
  // the size is set by the caller and the word is still too long for it: down to 18, before it is cut
  ctx.font = f(weight, min);
  if (min > 18 && long.some((x) => ctx.measureText(x).width > w)) return fit(ctx, text, w, h, { max: min - 2, min: 18, weight, lh, rows });
  const ls = words(ctx, text, w);
  const n = Math.max(1, Math.min(rows, Math.floor(h / (min * lh))));
  if (ls.length > n) { ls.length = n; ls[n - 1] = ls[n - 1].replace(/\s*\S*$/, '') + '…'; }
  return { s: min, ls, lh };
}
// lines drawn from (x, y) top; `side` 'start' | 'center' | 'end' in the deck's direction
/* The text layer (owner, 2026-12-21: «خلي الـ PDF ينسخ منه الكلام ويبحث فيه»): while a page is drawn for a download,
   ctx.__rec collects every line drawn with its box (canvas units), and pdfOf() lays it as invisible text over the
   picture, so the PDF can be searched, selected and copied. Kept in logical order: PDFium, pdf.js and poppler all read
   it back right that way. */
// a line is kept as its runs of one direction, each at its place in the picture: a reader that meets English inside
// an Arabic line in one piece turns the English around (PDFium did: «nienoihtollateM»)
const LAT = /[A-Za-z0-9\u00C0-\u024F]/;
function rec(ctx, t0, left, base, w, s) {
  if (!ctx.__rec || !t0 || !(w > 0)) return;
  const t = String(t0).replace(/[\u2066-\u2069]/g, '');
  if (!(AR.test(t) && LAT.test(t))) { ctx.__rec.push({ t, x: left, y: base, w, s }); return; }
  const runs = [];
  for (const ch of t) {
    const d = AR.test(ch) ? 'R' : LAT.test(ch) ? 'L' : '';
    const last = runs[runs.length - 1];
    if (last && (!d || last.d === d || !last.d)) { last.t += ch; if (!last.d) last.d = d; } else runs.push({ d, t: ch });
  }
  const rtl = AR.test(t.match(/[A-Za-z\u0600-\u06FF]/) ? t.match(/[A-Za-z\u0600-\u06FF]/)[0] : '') || ctx.direction === 'rtl';
  const all = ctx.measureText(t).width || w;
  const k = w / all;
  let cur = rtl ? left + w : left;
  runs.forEach((r) => {
    const rw = ctx.measureText(r.t).width * k;
    const x = rtl ? cur - rw : cur;
    cur = rtl ? cur - rw : cur + rw;
    const txt = r.t.trim();
    if (!txt) return;
    // the run's own spaces left out of its box
    const lead = ctx.measureText(r.t.slice(0, r.t.length - r.t.trimStart().length)).width * k;
    const tw = ctx.measureText(txt).width * k;
    ctx.__rec.push({ t: txt, x: rtl ? x + rw - lead - tw : x + lead, y: base, w: tw, s });
  });
}
function lines(ctx, L, x, y, w, { color, weight = 400, side = 'start', rtl, grad }) {
  ctx.font = f(weight, L.s);
  ctx.textRendering = 'geometricPrecision';
  ctx.fillStyle = grad || color;
  ctx.textBaseline = 'alphabetic';
  L.ls.map(ltrBits).forEach((ln, k) => {
    // an isolated name (coverLines) does not turn its line around: «Prepared by: ⁨محمد⁩»
    const own = AR.test(ln.replace(/\u2068[^\u2069]*\u2069?/g, '')) ? 'rtl' : 'ltr';
    // a line with no Arabic in an Arabic deck keeps its full stop at its end, and an Arabic line in an English one its order
    ctx.direction = side === 'center' || rtl || AR.test((ln.match(/\p{L}/u) || [''])[0]) ? own : 'ltr';
    const yy = y + L.s * (0.95 + k * L.lh);
    const mw = ctx.__rec ? ctx.measureText(ln).width : 0;
    if (side === 'center') { ctx.textAlign = 'center'; ctx.fillText(ln, x + w / 2, yy); rec(ctx, ln, x + w / 2 - mw / 2, yy, mw, L.s); return; }
    const right = (side === 'start') === rtl;
    ctx.textAlign = right ? 'right' : 'left';
    ctx.fillText(ln, right ? x + w : x, yy);
    rec(ctx, ln, right ? x + w - mw : x, yy, mw, L.s);
  });
  return L.ls.length * L.s * L.lh;
}
const heightOf = (L) => L.ls.length * L.s * L.lh;
/* units laid on pages (paperDraw, docDraw): → [[{ u, y }]]. A paragraph (u.L its lines, u.cut(n) → its first n lines and the rest)
   goes on over the page's end, two lines at least on each side; it used to move whole and leave half a page empty */
function paginate(us0, y0, top, bottom, pages = [[]]) {
  const us = us0.slice(), per = (u) => u.L.s * u.L.lh, can = (u) => u.cut && u.L.ls.length > 3;
  let y = y0, start = true;
  for (let k = 0; k < us.length; k++) {
    const u = us[k];
    let need = 0, j = k;
    for (; us[j] && us[j].keep && us[j + 1]; j++) need += us[j].h;   // a heading goes with what follows
    need += can(us[j]) ? per(us[j]) * 2 : us[j].h;
    if (!start && y + Math.min(need, bottom - top - 40) > bottom) {
      pages.push([]); y = top; start = true;
      if (u.head) { pages[pages.length - 1].push({ u: u.head, y }); y += u.head.h; }
    }
    if (can(u) && y + heightOf(u.L) > bottom) {
      const n = Math.min(u.L.ls.length - 2, Math.floor((bottom - y) / per(u)));
      if (n > 1) { const [a, b] = u.cut(n); pages[pages.length - 1].push({ u: a, y }); us.splice(k + 1, 0, b); y = bottom; start = false; continue; }
    }
    pages[pages.length - 1].push({ u, y });
    y += u.h; start = false;
  }
  return pages;
}

/* ---- shapes ---- */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
}
function shine(ctx, T, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y + h, x + w, y);
  T.shine.forEach((c, k) => g.addColorStop(k / (T.shine.length - 1), c));
  return g;
}
// a box; T.des: a presentation's design draws its boxes its own way
function glass(ctx, T, x, y, w, h, r = 26, strong) {
  if (T.des === 'frame') { rr(ctx, x, y, w, h, 6); ctx.fillStyle = T.glass; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = T.accent; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; return; }
  if (T.des === 'clean') { ctx.fillStyle = T.line; ctx.fillRect(x, y + h - 2, w, 3); return; }
  if (T.des === 'band') { rr(ctx, x, y, w, h, 10); ctx.fillStyle = T.glass2; ctx.fill(); ctx.fillStyle = T.accent; ctx.fillRect(T.rtl ? x + w - 8 : x, y, 8, h); return; }
  if (T.des === 'split') { rr(ctx, x, y, w, h, 44); ctx.fillStyle = T.glass2; ctx.fill(); return; }
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = strong ? T.glass2 : T.glass;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = T.line;
  ctx.stroke();
}
function bg(ctx, T, cover, W = 1920, H = 1080) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, T.bg[0]); g.addColorStop(1, T.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const glow = (x, y, r, rgb, a) => {
    const q = ctx.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = q; ctx.fillRect(0, 0, W, H);
  };
  const k = Math.max(W, H) / 1920;
  if (T.des === 'frame') { ctx.lineWidth = 4; ctx.strokeStyle = T.accent; ctx.strokeRect(34, 34, W - 68, H - 68); ctx.lineWidth = 1.5; ctx.strokeStyle = T.line; ctx.strokeRect(48, 48, W - 96, H - 96); return; }
  if (T.des === 'clean') { ctx.fillStyle = shine(ctx, T, 0, 0, W, 14); ctx.fillRect(0, 0, W, 14); return; }
  if (T.des === 'band') { glow(T.rtl ? 0 : W, H, 800 * k, T.glow, 0.14); ctx.fillStyle = shine(ctx, T, 0, H - 22, W, 22); ctx.fillRect(0, H - 22, W, 22); return; }
  if (T.des === 'split') {
    ctx.strokeStyle = T.accent; ctx.lineWidth = 3;
    [260, 360, 460].forEach((r, j) => { ctx.globalAlpha = 0.22 - j * 0.06; ctx.beginPath(); ctx.arc(T.rtl ? 0 : W, H, r, 0, Math.PI * 2); ctx.stroke(); });
    ctx.globalAlpha = 1; glow(T.rtl ? W : 0, 0, 700 * k, T.glow, 0.16); return;
  }
  glow(W * 0.92, -60, (cover ? 900 : 700) * k, T.glow, cover ? 0.26 : 0.16);
  glow(-80, H + 40, (cover ? 760 : 560) * k, T.glow2, cover ? 0.16 : 0.08);
  // a faint dot grid, like the site's hero
  ctx.fillStyle = T.line;
  for (let x = 40; x < W; x += 48) for (let y = 40; y < H; y += 48) { ctx.globalAlpha = 0.35; ctx.fillRect(x, y, 2, 2); }
  ctx.globalAlpha = 1;
}
async function icon(ctx, name, color, x, y, s, sw) {
  const im = await iconImg(name, color, sw);
  if (im) ctx.drawImage(im, x, y, s, s);
}
// the icon in a tile with the «لمعة»
async function tile(ctx, T, name, x, y, s) {
  rr(ctx, x, y, s, s, s * (T.des === 'split' ? 0.5 : T.des === 'frame' ? 0.06 : 0.28));
  ctx.fillStyle = shine(ctx, T, x, y, s, s); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = T.edge; ctx.stroke();
  await icon(ctx, name, T.ink, x + s * 0.2, y + s * 0.2, s * 0.6, 2.2);
}
function pill(ctx, T, text, x, y, { size = 26, fill, color, side, rtl }) {
  ctx.font = f(600, size);
  ctx.direction = AR.test(text) ? 'rtl' : 'ltr';
  const w = ctx.measureText(text).width + size * 1.3, h = size * 1.75;
  const xx = side === 'end' ? x - w : x;
  rr(ctx, xx, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, xx + w / 2, y + h / 2 + 1);
  rec(ctx, text, xx + size * 0.65, y + h / 2 + size * 0.36, w - size * 1.3, size);
  ctx.textBaseline = 'alphabetic';
  return { w, h, x: xx, rtl };
}

/* ---- the slides ---- */
const X = (rtl, x, w) => (rtl ? W - x - w : x);   // a box measured from the start side

const byLine = (d, rtl) => [d.who, new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { year: 'numeric', month: 'long' })].filter(Boolean).map((x) => `\u2068${x}\u2069`).join('  ·  ');
// the title slide of the other designs
async function coverOf(ctx, T, d, rtl) {
  const V = T.des, icn = d.plan.ic || 'spark';
  bg(ctx, T, true);
  const mid = V === 'frame';
  const box = { split: [X(rtl, 800, 1010), 1010], frame: [260, 1400], band: [M, W - 2 * M], clean: [M, W - 2 * M] }[V];
  if (V === 'split') {
    const px = rtl ? W - 700 : 0;
    ctx.fillStyle = shine(ctx, T, px, 0, 700, H); ctx.fillRect(px, 0, 700, H);
    await icon(ctx, icn, T.ink, px + 175, H / 2 - 175, 350, 1.5);
  }
  const tL = fit(ctx, d.plan.title, box[1], V === 'band' ? 300 : 400, { max: V === 'clean' ? 128 : 100, min: 50, weight: 700, lh: 1.17, rows: 4 });
  const sL = d.plan.sub ? fit(ctx, d.plan.sub, box[1], 130, { max: 38, min: 26, lh: 1.4, rows: 2 }) : null;
  const all = heightOf(tL) + (sL ? heightOf(sL) + 34 : 0);
  let y = V === 'band' ? 560 : V === 'clean' ? 250 : (H - all) / 2 - (mid ? -40 : 30);
  if (V === 'band') {
    ctx.fillStyle = shine(ctx, T, 0, 480, W, 380); ctx.fillRect(0, 480, W, 380);
    y = 480 + (380 - heightOf(tL)) / 2;
    await tile(ctx, { ...T, des: '' }, icn, X(rtl, M, 150), 230, 150);
  }
  if (mid) await tile(ctx, T, icn, W / 2 - 60, y - 170, 120);
  lines(ctx, tL, box[0], y, box[1], { color: V === 'band' ? T.ink : T.text, weight: 700, rtl, side: mid ? 'center' : 'start' });
  y = V === 'band' ? 890 : y + heightOf(tL) + 34;
  if (V === 'clean') { ctx.fillStyle = T.accent; ctx.fillRect(X(rtl, M, 300), y, 300, 12); y += 46; }
  if (sL) lines(ctx, sL, box[0], y, box[1], { color: T.muted, rtl, side: mid ? 'center' : 'start' });
  const bL = fit(ctx, byLine(d, rtl), box[1], 50, { max: 28, min: 20, rows: 1 });
  lines(ctx, bL, box[0], V === 'band' ? 170 : H - 150, box[1], { color: V === 'band' ? T.muted : T.accent, weight: 600, rtl, side: mid ? 'center' : V === 'band' ? 'end' : 'start' });
}
async function cover(ctx, T, d, rtl) {
  if (T.des) { await coverOf(ctx, T, d, rtl); return; }
  bg(ctx, T, true);
  const icn = d.plan.ic || 'spark';
  // a big faint icon on the far side
  ctx.globalAlpha = 0.07;
  await icon(ctx, icn, T.text, rtl ? 90 : W - 650, 250, 560, 1.4);
  ctx.globalAlpha = 1;
  await tile(ctx, T, icn, X(rtl, M, 120), 250, 120);
  const tw = 1260;
  const tL = fit(ctx, d.plan.title, tw, 330, { max: 104, min: 54, weight: 700, lh: 1.16, rows: 3 });
  const ty = 420;
  lines(ctx, tL, X(rtl, M, tw), ty, tw, { weight: 700, rtl, grad: shine(ctx, T, X(rtl, M, tw), ty, tw, heightOf(tL)) });
  let y = ty + heightOf(tL) + 20;
  if (d.plan.sub) {
    const sL = fit(ctx, d.plan.sub, tw, 130, { max: 40, min: 26, weight: 400, lh: 1.4, rows: 2 });
    y += lines(ctx, sL, X(rtl, M, tw), y, tw, { color: T.muted, rtl }) + 24;
  }
  rr(ctx, X(rtl, M, 220), y + 6, 220, 8, 4); ctx.fillStyle = shine(ctx, T, X(rtl, M, 220), y, 220, 8); ctx.fill();
  const by = byLine(d, rtl);   // isolated, so a Latin name and an Arabic date keep their order
  pill(ctx, T, by, rtl ? W - M : M, H - M - 50, { size: 26, fill: T.glass2, color: T.muted, side: rtl ? 'end' : 'start' });
}

// a slide's title in the other designs: the content below starts at TOP in all of them
async function headOf(ctx, T, x, d, rtl, n) {
  const V = T.des, mid = V === 'frame', num = d.show.num ? String(n).padStart(2, '0') : '';
  const lead = V === 'split' && num ? 190 : V === 'split' ? 0 : V === 'band' ? 40 : 0;
  const tail = num && V !== 'split' ? 130 : 0;
  if (V === 'band') { ctx.fillStyle = T.glass2; ctx.fillRect(0, 56, W, 136); ctx.fillStyle = shine(ctx, T, X(rtl, 0, M + 10), 56, M + 10, 136); ctx.fillRect(X(rtl, 0, M + 10), 56, M + 10, 136); await icon(ctx, x.s.ic || x.ic || 'spark', T.ink, X(rtl, 28, 68), 90, 68, 2.2); }
  const tw = W - 2 * M - lead - tail * (mid ? 2 : 1), tx = mid ? M + tail : X(rtl, M + lead, tw);
  const L = fit(ctx, x.s.t || x.t, tw, 124, { max: V === 'clean' ? 66 : 58, min: 34, weight: 700, lh: 1.15, rows: 2 });
  lines(ctx, L, tx, 124 - heightOf(L) / 2, tw, { color: V === 'frame' || V === 'clean' ? T.accent : T.text, weight: 700, rtl, side: mid ? 'center' : 'start' });
  if (V === 'split' && num) { const nL = fit(ctx, num, 170, 150, { max: 118, min: 118, weight: 700, lh: 1.1, rows: 1 }), nx = X(rtl, M, 170); lines(ctx, nL, nx, 58, 170, { weight: 700, rtl, grad: shine(ctx, T, nx, 58, 170, 130) }); }
  if (tail) { const nL = fit(ctx, num, 120, 40, { max: 28, min: 28, weight: 600, rows: 1 }); lines(ctx, nL, X(rtl, W - M - 120, 120), 108, 120, { color: T.faint, rtl, side: 'end' }); }
  if (mid) { ctx.fillStyle = T.accent; ctx.fillRect(W / 2 - 90, 204, 180, 4); }
  if (V === 'clean') { ctx.fillStyle = T.accent; ctx.fillRect(X(rtl, M, 110), 200, 110, 9); }
}
async function head(ctx, T, x, d, rtl, n) {
  bg(ctx, T, false);
  if (T.des) { await headOf(ctx, T, x, d, rtl, n); return; }
  const ic = x.s.ic || x.ic || 'spark';
  await tile(ctx, T, ic, X(rtl, M, 92), 70, 92);
  const tw = W - 2 * M - 92 - 34 - (d.show.num ? 130 : 0);
  const tL = fit(ctx, x.s.t || x.t, tw, 120, { max: 58, min: 34, weight: 700, lh: 1.15, rows: 2 });
  const ty = 70 + 46 - heightOf(tL) / 2;
  lines(ctx, tL, X(rtl, M + 92 + 34, tw), ty, tw, { color: T.text, weight: 700, rtl });
  if (d.show.num) pill(ctx, T, String(n).padStart(2, '0'), rtl ? M : W - M, 92, { size: 26, fill: T.glass2, color: T.accent, side: rtl ? 'start' : 'end' });
  // a thin line under the title, bright at the start
  const g = ctx.createLinearGradient(rtl ? W - M : M, 0, rtl ? M : W - M, 0);
  g.addColorStop(0, T.accent); g.addColorStop(0.35, T.line); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(M, 196, W - 2 * M, 3);
}
function foot(ctx, T, x, d, rtl) {
  if (!d.show.src || !x.s.refs || !x.s.refs.length) return;
  const t = (rtl ? 'المصدر: ' : 'Source: ') + Array.from(new Set(x.s.refs.map((r) => r.s || r.c))).join(' · ');
  const L = fit(ctx, t, W - 2 * M, 40, { max: 22, min: 18, rows: 1 });
  lines(ctx, L, M, H - 70, W - 2 * M, { color: T.faint, rtl });
}

const TOP = 250, BOT = H - 100;
// a point: its term (h) in the accent colour, then its line
function ptFit(ctx, p, w, h, max, min) {
  for (let s = max; s >= min; s -= 2) {
    const hL = p.h ? fit(ctx, p.h, w, 999, { max: s, min: s, weight: 700, lh: 1.25 }) : null;
    const tL = p.t ? fit(ctx, p.t, w, 999, { max: Math.round(s * 0.9), min: Math.round(s * 0.9), weight: 400, lh: 1.42 }) : null;
    const all = (hL ? heightOf(hL) : 0) + (tL ? heightOf(tL) : 0) + (hL && tL ? s * 0.3 : 0);
    if (all <= h || s <= min) return { hL, tL, all, s };
  }
  return null;
}
function ptDraw(ctx, T, F, x, y, w, rtl, side = 'start', hColor) {
  let yy = y;
  if (F.hL) yy += lines(ctx, F.hL, x, yy, w, { color: hColor || T.accent, weight: 700, rtl, side }) + (F.tL ? F.s * 0.3 : 0);
  if (F.tL) lines(ctx, F.tL, x, yy, w, { color: T.text, rtl, side });
}
// one size for every point of a group, the biggest at which all fit their boxes
function groupFit(ctx, ps, w, h, max, min) {
  for (let s = max; s >= min; s -= 2) {
    const Fs = ps.map((p) => ptFit(ctx, p, w, 99999, s, s));
    if (Fs.every((F) => F.all <= h)) return Fs;
  }
  return ps.map((p) => ptFit(ctx, p, w, 99999, min, min));
}

async function list(ctx, T, ps, x0, y0, w, h, rtl, numbered, top, from = 0) {
  const gap = 18, pad = 26, dot = numbered ? 58 : 40;
  const iw = w - pad * 2 - dot - 18;
  let Fs;
  for (let s = 50; s >= 22; s -= 2) {
    Fs = ps.map((p) => ptFit(ctx, p, iw, 99999, s, s));
    const tot = Fs.reduce((a, F) => a + F.all + pad * 2, 0) + gap * (ps.length - 1);
    if (tot <= h) break;
  }
  const tot = Fs.reduce((a, F) => a + F.all + pad * 2, 0) + gap * (ps.length - 1);
  let y = top ? y0 + 20 : y0 + Math.max(0, (h - tot) / 2 - 10);
  for (let k = 0; k < ps.length; k++) {
    const F = Fs[k], rh = F.all + pad * 2;
    glass(ctx, T, x0, y, w, rh, 24);
    const dx = rtl ? x0 + w - pad - dot : x0 + pad;
    if (numbered) {
      rr(ctx, dx, y + pad - 4, dot, dot, dot / 2); ctx.fillStyle = shine(ctx, T, dx, y, dot, dot); ctx.fill();
      ctx.font = f(700, 28); ctx.fillStyle = T.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
      ctx.fillText(String(from + k + 1), dx + dot / 2, y + pad - 4 + dot / 2 + 1); ctx.textBaseline = 'alphabetic';
    } else {
      rr(ctx, dx + 8, y + pad + F.s * 0.32, 22, 22, 11); ctx.fillStyle = shine(ctx, T, dx, y, 30, 30); ctx.fill();
    }
    ptDraw(ctx, T, F, rtl ? x0 + pad : x0 + pad + dot + 18, y + pad, iw, rtl);
    y += rh + gap;
  }
}

async function cards(ctx, T, ps, x0, y0, w, h, rtl, ic, tick) {
  const n = ps.length;
  const cols = n <= 3 ? n : n === 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const gap = 30, cw = (w - gap * (cols - 1)) / cols, room = (h - gap * (rows - 1)) / rows;
  const pad = 38, is = 78;
  const Fs = groupFit(ctx, ps, cw - pad * 2, room - pad * 2 - is - 26, n <= 3 ? 50 : 46, 20);
  const ch = Math.min(room, Math.max(...Fs.map((F) => F.all)) + pad * 2 + is + 26);
  const yTop = y0 + Math.max(0, (h - (ch * rows + gap * (rows - 1))) / 2);
  for (let k = 0; k < n; k++) {
    const r = Math.floor(k / cols), c = k % cols;
    const inRow = r === rows - 1 ? n - r * cols : cols;
    const shift = (cols - inRow) * (cw + gap) / 2;   // a short last row sits in the middle
    const cx = rtl ? x0 + w - (c + 1) * cw - c * gap - shift : x0 + c * (cw + gap) + shift;
    const cy = yTop + r * (ch + gap);
    glass(ctx, T, cx, cy, cw, ch, 30, true);
    rr(ctx, cx + 30, cy, cw - 60, 6, 3); ctx.fillStyle = shine(ctx, T, cx, cy, cw, 6); ctx.fill();
    const ix = rtl ? cx + cw - pad - is : cx + pad;
    rr(ctx, ix, cy + pad, is, is, 22); ctx.fillStyle = T.glass2; ctx.fill(); ctx.strokeStyle = T.line; ctx.lineWidth = 2; ctx.stroke();
    await icon(ctx, tick ? 'tick' : (ps[k].ic || ic || 'spark'), T.accent, ix + 15, cy + pad + 15, is - 30, 2.2);
    ptDraw(ctx, T, Fs[k], cx + pad, cy + pad + is + 26, cw - pad * 2, rtl);
  }
}

async function steps(ctx, T, ps, x0, y0, w, h, rtl) {
  const n = ps.length;
  if (n > 5) return list(ctx, T, ps, x0, y0, w, h, rtl, true);
  const gap = 26, cw = (w - gap * (n - 1)) / n, dot = 96, pad = 30;
  const Fs = groupFit(ctx, ps, cw - pad * 2, h - dot - 70 - pad * 2, n <= 3 ? 48 : 42, 20);
  const ch = Math.max(...Fs.map((F) => F.all)) + pad * 2;
  y0 += Math.max(0, (h - (40 + dot + 30 + ch)) / 2 - 20);
  const lineY = y0 + 40 + dot / 2;
  // the road between the numbers
  const g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
  g.addColorStop(0, T.accent); g.addColorStop(1, T.glow2 ? `rgba(${T.glow2},.9)` : T.accent);
  ctx.fillStyle = g; ctx.globalAlpha = 0.55; ctx.fillRect(x0 + cw / 2, lineY - 3, w - cw, 6); ctx.globalAlpha = 1;
  const top = y0 + 40 + dot + 30;
  for (let k = 0; k < n; k++) {
    const cx = rtl ? x0 + w - (k + 1) * cw - k * gap : x0 + k * (cw + gap);
    const dx = cx + cw / 2 - dot / 2;
    rr(ctx, dx - 10, y0 + 30, dot + 20, dot + 20, (dot + 20) / 2); ctx.fillStyle = T.bg[1]; ctx.fill();
    rr(ctx, dx, y0 + 40, dot, dot, dot / 2); ctx.fillStyle = shine(ctx, T, dx, y0 + 40, dot, dot); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = T.edge; ctx.stroke();
    ctx.font = f(700, 44); ctx.fillStyle = T.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
    ctx.fillText(String(k + 1), dx + dot / 2, y0 + 40 + dot / 2 + 2); ctx.textBaseline = 'alphabetic';
    glass(ctx, T, cx, top, cw, ch, 26, true);
    ptDraw(ctx, T, Fs[k], cx + pad, top + pad, cw - pad * 2, rtl, 'center');
  }
}

async function compare(ctx, T, x, x0, y0, w, h, rtl) {
  const cols = [0, 1].map((c) => x.pts.filter((p) => (p.c || 0) === c));
  const names = (x.s.cols || []).concat(['', '']).slice(0, 2);
  const gap = 90, cw = (w - gap) / 2, pad = 36, hh = 100, sp = 28;
  const colors = [T.accent, T.accent2];
  const n = Math.max(cols[0].length, cols[1].length, 1);
  const FF = [0, 1].map((c) => groupFit(ctx, cols[c], cw - pad * 2 - 40, (h - hh - pad * 2) / n - sp, 44, 20));
  const sz = Math.min(...FF.filter((x) => x.length).map((x) => x[0].s));
  const Fz = [0, 1].map((c) => cols[c].map((p) => ptFit(ctx, p, cw - pad * 2 - 40, 99999, sz, sz)));
  const need = Math.max(...Fz.map((x) => x.reduce((a, F) => a + F.all + sp, 0))) + hh + pad * 2 - sp;
  const bh = Math.min(h, need);
  y0 += (h - bh) / 2; h = bh;
  for (let c = 0; c < 2; c++) {
    const cx = rtl ? x0 + w - (c + 1) * cw - c * gap : x0 + c * (cw + gap);
    glass(ctx, T, cx, y0, cw, h, 30, true);
    rr(ctx, cx, y0, cw, hh, [30, 30, 0, 0]);
    ctx.fillStyle = c === 0 ? shine(ctx, T, cx, y0, cw, hh) : T.glass2; ctx.fill();
    const nL = fit(ctx, names[c] || '—', cw - 60, hh - 20, { max: 40, min: 24, weight: 700, rows: 1 });
    lines(ctx, nL, cx + 30, y0 + hh / 2 - nL.s * 0.62, cw - 60, { color: c === 0 ? T.ink : colors[1], weight: 700, side: 'center', rtl });
    const Fs = Fz[c];
    let y = y0 + hh + pad;
    Fs.forEach((F) => {
      const dx = rtl ? cx + cw - pad - 22 : cx + pad;
      rr(ctx, dx, y + F.s * 0.35, 18, 18, 9); ctx.fillStyle = c === 0 ? T.accent : colors[1]; ctx.fill();
      ptDraw(ctx, T, F, rtl ? cx + pad : cx + pad + 40, y, cw - pad * 2 - 40, rtl, 'start', c === 0 ? T.accent : colors[1]);
      y += F.all + sp;
    });
  }
  // «VS» between them
  const vx = x0 + w / 2 - 50, vy = y0 + h / 2 - 50;
  rr(ctx, vx, vy, 100, 100, 50); ctx.fillStyle = T.bg[1]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = T.accent; ctx.stroke();
  ctx.font = f(700, 34); ctx.fillStyle = T.accent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
  ctx.fillText('VS', vx + 50, vy + 52); ctx.textBaseline = 'alphabetic';
}

async function key(ctx, T, x, x0, y0, w, h, rtl) {
  const big = x.s.big || '';
  const bL = fit(ctx, big, w, 230, { max: 180, min: 80, weight: 700, lh: 1.05, rows: 1 });
  const bw = bL.s ? (ctx.font = f(700, bL.s), ctx.measureText(bL.ls[0] || '').width) : 0;
  lines(ctx, bL, x0, y0 + 10, w, { weight: 700, side: 'center', rtl, grad: shine(ctx, T, x0 + w / 2 - bw / 2, y0, bw, bL.s) });
  let y = y0 + 10 + bL.s * 1.3;
  if (x.s.bigT) {
    const tL = fit(ctx, x.s.bigT, w * 0.78, 120, { max: 40, min: 26, weight: 400, rows: 2 });
    y += lines(ctx, tL, x0 + w * 0.11, y, w * 0.78, { color: T.muted, side: 'center', rtl }) + 40;
  } else y += 30;
  if (x.pts.length) await cards(ctx, T, x.pts.slice(0, 4), x0, y, w, y0 + h - y, rtl, x.s.ic);
}

async function picture(ctx, T, pic, x0, y0, w, h, cap) {
  const im = await picImg(pic);
  if (!im) return false;
  glass(ctx, T, x0, y0, w, h, 30, true);
  const ch = cap ? 60 : 0;
  const k = Math.min((w - 40) / im.naturalWidth, (h - 40 - ch) / im.naturalHeight);
  const pw = im.naturalWidth * k, ph = im.naturalHeight * k;
  const px = x0 + (w - pw) / 2, py = y0 + 20 + (h - 40 - ch - ph) / 2;
  ctx.save(); rr(ctx, px, py, pw, ph, 20); ctx.clip(); ctx.drawImage(im, px, py, pw, ph); ctx.restore();
  if (cap) { const L = fit(ctx, cap, w - 40, 50, { max: 24, min: 18, rows: 1 }); lines(ctx, L, x0 + 20, y0 + h - 58, w - 40, { color: T.muted, side: 'center' }); }
  return true;
}

async function body(ctx, T, x, d, rtl, n) {
  await head(ctx, T, x, d, rtl, n);
  const ps = x.pts.map(pOf);
  const lay = x.kind === 'sum' ? 'sum' : x.s.lay || 'list';
  const pic = d.show.pics && lay === 'list' && (x.s.refs || []).map((r) => r.im).find(Boolean);
  let x0 = M, w = W - 2 * M;
  const y0 = TOP, h = BOT - TOP - (d.show.src && x.s.refs && x.s.refs.length ? 20 : 0);
  if (pic) {
    const pw = 700;
    if (await picture(ctx, T, pic[0], rtl ? M : W - M - pw, y0, pw, h, pic[rtl ? 1 : 2] || pic[1] || '')) { w -= pw + 40; if (!rtl) x0 = M; else x0 = M + pw + 40; }
  }
  const one = { ...x, pts: ps };
  if (!ps.length) { /* nothing to draw */ } else if (lay === 'cards' && ps.length >= 2) await cards(ctx, T, ps.slice(0, 6), x0, y0, w, h, rtl, x.s.ic);
  else if (lay === 'sum') await cards(ctx, T, ps.slice(0, 6), x0, y0, w, h, rtl, 'check', true);
  else if (lay === 'steps' && ps.length >= 2) await steps(ctx, T, ps, x0, y0, w, h, rtl);
  else if (lay === 'compare' && x.s.cols) await compare(ctx, T, one, x0, y0, w, h, rtl);
  else if (lay === 'key' && x.s.big) await key(ctx, T, one, x0, y0, w, h, rtl);
  else await list(ctx, T, ps, x0, y0, w, h, rtl, false);
  foot(ctx, T, x, d, rtl);
}

async function refsSlide(ctx, T, refs, d, rtl, n, from) {
  await head(ctx, T, { s: { t: rtl ? 'المراجع' : 'References', ic: 'book' } }, d, rtl, n);
  await list(ctx, T, refs.map((t) => ({ t })), M, TOP, W - 2 * M, BOT - TOP, rtl, true, true, from);
}

/* Every slide the student kept, drawn: [{ canvas, notes }]. `scale` 1 = 1920×1080. */
export async function drawDeck(d, scale = 1) {
  await loadFonts();
  const rtl = d.lang !== 'en';
  const V = desOf('deck', d.des);
  const T = { ...lookOf(d.theme), des: V === 'tiles' ? '' : V, rtl };
  const kept = keptOf(d);
  const out = [];
  const page = async (fn, notes = '') => {
    const c = document.createElement('canvas');
    c.width = Math.round(W * scale); c.height = Math.round(H * scale);
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    ctx.__rec = [];
    await fn(ctx);
    out.push({ canvas: c, notes, text: ctx.__rec, W, H });
  };
  if (d.show.cover) await page((ctx) => cover(ctx, T, d, rtl));
  for (let k = 0; k < kept.length; k++) {
    const x = kept[k];
    await page((ctx) => body(ctx, T, x, d, rtl, k + 1), d.show.notes ? x.s.notes || '' : '');
  }
  const refs = refsOf(d, kept);
  if (d.show.refs) for (const [k, r] of refPages(refs).entries()) await page((ctx) => refsSlide(ctx, T, r, d, rtl, kept.length + 1 + k, refPages(refs).slice(0, k).flat().length));
  return out;
}

const blobOf = (c) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92));
function save(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* Drawn pages ([{ canvas, text, W, H }]) as one PDF of `pt` [w, h] points: the picture, and the text over it,
   invisible (text render mode 3), each line squeezed (Tz) to the width it has in the picture. The font is the site's
   Readex Pro (public/fonts, OFL), fetched only now; without it the PDF still comes, as pictures only. */
let fontBytes = null;
export async function pdfOf(pages, pt, meta = {}) {
  const L = await import('pdf-lib');
  const pdf = await L.PDFDocument.create();
  if (meta.title) pdf.setTitle(meta.title);
  if (meta.who) pdf.setAuthor(meta.who);
  pdf.setCreator('PharmaDuck');
  let font = null;
  try {
    const { default: fontkit } = await import('@pdf-lib/fontkit');
    pdf.registerFontkit(fontkit);
    if (!fontBytes) fontBytes = fetch('/fonts/ReadexPro.ttf').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('font'))));
    font = await pdf.embedFont(await fontBytes, { subset: true, features: { liga: false, rlig: false, dlig: false, clig: false } });   // no lam-alef ligature: it gave its letters back swapped
  } catch { fontBytes = null; font = null; }
  for (const p of pages) {
    const jpg = await pdf.embedJpg(await (await blobOf(p.canvas)).arrayBuffer());
    const pg = pdf.addPage(pt);
    pg.drawImage(jpg, { x: 0, y: 0, width: pt[0], height: pt[1] });
    if (!font || !p.text) continue;
    const k = pt[0] / p.W;
    for (const r of p.text) {
      try {
        const size = r.s * k;
        const nat = font.widthOfTextAtSize(r.t, size);
        if (!(nat > 0)) continue;
        pg.pushOperators(L.pushGraphicsState(), L.setTextRenderingMode(L.TextRenderingMode.Invisible), L.setCharacterSqueeze(Math.max(20, Math.min(400, (r.w * k / nat) * 100))));
        pg.drawText(r.t, { x: r.x * k, y: pt[1] - r.y * k, size, font });
        pg.pushOperators(L.popGraphicsState());
      } catch { /* a line the font can't write stays picture only */ }
    }
  }
  return pdf.save();
}
export async function downloadPdf(d) {
  const pages = await drawDeck(d, 1);
  const bytes = await pdfOf(pages, [960, 540], { title: d.plan.title, who: d.who });
  save(new Blob([bytes], { type: 'application/pdf' }), fileName(d).replace(/\.pptx$/, '.pdf'));
}
// a PowerPoint of the drawn slides: the same look everywhere, the speaker notes kept
export async function downloadPptxPics(d) {
  const [{ default: Pptx }, pages] = await Promise.all([import('pptxgenjs'), drawDeck(d, 1)]);
  const p = new Pptx();
  p.layout = 'LAYOUT_WIDE';
  p.title = d.plan.title;
  p.author = d.who || 'PharmaDuck';
  pages.forEach((pg) => {
    const s = p.addSlide();
    s.addImage({ data: pg.canvas.toDataURL('image/jpeg', 0.92).replace(/^data:/, ''), x: 0, y: 0, w: 13.333, h: 7.5 });
    // the same text, see-through over the picture, so PowerPoint can find and copy it too (144 canvas px = 1 inch)
    (pg.text || []).forEach((r) => s.addText(r.t, {
      x: r.x / 144, y: (r.y - r.s * 0.95) / 144, w: r.w / 144 + 0.05, h: (r.s * 1.3) / 144, fontSize: Math.max(4, r.s / 2), fontFace: 'Arial',
      color: '000000', transparency: 100, margin: 0, valign: 'top', wrap: false, rtlMode: AR.test(r.t), align: AR.test(r.t) ? 'right' : 'left',
    }));
    if (pg.notes) s.addNotes(pg.notes);
  });
  await p.writeFile({ fileName: fileName(d) });
}

// the drawing kit, for the other papers drawn in the same look (lib/docDraw.js: the summary, the poster, a report)
export const KIT = { FONT, AR, f, words, fit, lines, heightOf, paginate, rr, shine, glass, bg, icon, tile, pill, picImg, save, blobOf };
