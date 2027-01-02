// The three cards' faces, drawn on a canvas; p = seconds since the face showed.
import { clamp, lerp, prog, outBack, outCubic, smooth } from '../lib/time.js';
export const CW = 1000, CH = 1120;
// Lucide drawings, copied from apps/web/src/lib/lineIcons.js
const PAD = ['M6 11h4', 'M8 9v4', 'M15 12h.01', 'M18 10h.01', 'M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z'];
const STAR = ['M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z'];
const CHECK = ['M20 6 9 17l-5-5'], HEAD = ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'];
function icon(g, paths, cx, cy, size, color, w = 2, fill) {
  if (size < 1) return; g.save(); g.translate(cx - size / 2, cy - size / 2); g.scale(size / 24, size / 24);
  g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color;
  for (const d of paths) { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } g.stroke(p); } g.restore();
}
const rr = (g, x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } };
const INK = '#07120D', GREEN = '#0E8F66', MINT = '#34D399', PALE = '#D1FAE5', CREAM = '#FFFDF6', BREAD = '#F6B23A';
export const NAMES = ['ملخصات مرتبة', 'امتحانات سابقة', 'ألعاب بتدرّسك'];
export function sheet(g, w, h, seed = 0) {               // a loose page: title bar, lines, an ink edge
  g.clearRect(0, 0, w, h); rr(g, 7, 7, w - 14, h - 14, 20, CREAM); g.lineWidth = 14; g.strokeStyle = '#1a120c'; g.stroke();
  rr(g, w * 0.5, h * 0.1, w * 0.36, h * 0.055, 9, [MINT, BREAD, GREEN][seed % 3]);
  for (let i = 0; i < 7; i++) { const l = w * [0.72, 0.64, 0.7, 0.42, 0.72, 0.6, 0.5][(i + seed) % 7]; rr(g, w * 0.86 - l, h * (0.23 + i * 0.095), l, h * 0.028, 6, '#B9C9BF'); }
}
export function face(g, n, p) {
  g.clearRect(0, 0, CW, CH); rr(g, 12, 12, CW - 24, CH - 24, 74, CREAM); g.lineWidth = 24; g.strokeStyle = '#1a120c'; g.stroke();
  g.save(); rr(g, 62, 62, CW - 124, 720, 44); g.clip();
  const bg = g.createLinearGradient(0, 62, 0, 782); bg.addColorStop(0, '#1B7A55'); bg.addColorStop(1, '#0C3B29'); g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
  [notes, exam, game][n](g, Math.max(0, p)); g.restore();
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = '700 114px "Readex Pro"';
  g.fillText(NAMES[n], CW / 2, 930);
}
function notes(g, p) {                                    // scattered lines slide into tidy rows
  icon(g, HEAD, 800, 180, 120 * outBack(prog(p, 0, 0.3)), PALE, 2.1); rr(g, 700 - 380, 155, 380, 50, 25, MINT);
  for (let i = 0; i < 4; i++) {
    const k = outBack(prog(p, 0.08 + i * 0.09, 0.5 + i * 0.09), 1.2), w = [500, 420, 470, 340][i], y = 330 + i * 112;
    g.save(); g.translate(lerp(500 + [-180, 160, -60, 120][i], 720 - w / 2, k), lerp(520 + [60, -130, 120, -20][i], y, k)); g.rotate((1 - k) * [0.7, -0.5, 1.1, -0.9][i]);
    rr(g, -w / 2, -21, w, 42, 21, '#F4FBF6'); g.restore();
    const c = prog(p, 0.45 + i * 0.12, 0.65 + i * 0.12);
    if (c > 0) { g.beginPath(); g.arc(800, y, 38 * outBack(c, 2.5), 0, 7); g.fillStyle = MINT; g.fill(); icon(g, CHECK, 800, y, 50 * outBack(c, 2.5), INK, 3.4); }
  }
}
function exam(g, p) {                                     // four choices; the right one is circled
  rr(g, 200, 130, 600, 46, 23, '#F4FBF6'); rr(g, 200, 206, 400, 46, 23, 'rgba(244,251,246,.6)');
  const pick = prog(p, 0.5, 0.68);
  ['A', 'B', 'C', 'D'].forEach((c, i) => {
    const k = outBack(prog(p, i * 0.07, 0.3 + i * 0.07), 1.4), y = 352 + i * 112, on = i === 1 ? pick : 0; if (k <= 0) return;
    g.save(); g.translate(500, y); g.scale(k * (1 + 0.06 * Math.sin(on * Math.PI)), k * (1 + 0.06 * Math.sin(on * Math.PI)));
    rr(g, -330, -45, 660, 90, 45, on ? MINT : 'rgba(209,250,229,.16)'); g.lineWidth = 6; g.strokeStyle = on ? PALE : 'rgba(209,250,229,.55)'; g.stroke();
    g.fillStyle = on ? INK : PALE; g.font = '700 62px "Readex Pro"'; g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, -268, 4);
    rr(g, -200, -15, [300, 380, 250, 330][i], 30, 15, on ? 'rgba(7,18,13,.55)' : 'rgba(209,250,229,.4)');
    if (on) icon(g, CHECK, 268, 0, 66 * outBack(on, 3), INK, 3.6); g.restore();
  });
}
function game(g, p) {                                     // the pad jumps and gives three stars
  const k = outBack(prog(p, 0, 0.35), 2), hop = Math.abs(Math.sin(prog(p, 0.4, 1.0) * Math.PI * 2)) * 34 * (1 - prog(p, 0.4, 1.0) * 0.5);
  g.save(); g.translate(500, 545 - hop); g.rotate(Math.sin(p * 9) * 0.05 * (1 - prog(p, 0.3, 1.1))); icon(g, PAD, 0, 0, 470 * k, PALE, 1.7, 'rgba(7,18,13,.35)'); g.restore();
  [[250, 250, 0.42], [500, 190, 0.56], [750, 250, 0.7]].forEach(([x, y, a]) => { const q = outBack(prog(p, a, a + 0.28), 2.6); icon(g, STAR, x, y, 150 * q, INK, 1.4, BREAD); });
}
