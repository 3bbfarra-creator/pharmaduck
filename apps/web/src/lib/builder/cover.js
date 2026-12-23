/* «الرابط» and «صورة الغلاف» of an uploaded page, game or challenge (owner, 2026-12-23): the picture WhatsApp and Telegram show
   beside its link, 1200×630, in the look of tools/make-og-images.py. Drawn here from the name and its line at every save
   (over public/og/base.jpg, made by that tool), or the developer's own picture. Kept as ch.cover, the address as ch.link. */
import { slugOf } from '@/lib/builder/rules';

const W = 1200, H = 630, RIGHT = 1120, ROOM = 600;
const MAX = 90000;   // it is saved inside the item, whose whole row stays under 1.8 MB
export const linkFor = (c) => slugOf(c.link || c.en).replace(/-+$/, '');

function pack(cv) {
  let d = '';
  for (let q = 0.86; q > 0.2; q -= 0.12) { d = cv.toDataURL('image/jpeg', q); if (d.length <= MAX) break; }
  return d;
}
const load = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('read')); im.src = src; });
const canvas = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; };

function wrap(x, text, room) {
  const out = [];
  let line = '';
  text.split(/\s+/).filter(Boolean).forEach((w) => {
    const t = line ? `${line} ${w}` : w;
    if (line && x.measureText(t).width > room) { out.push(line); line = w; } else line = t;
  });
  if (line) out.push(line);
  return out;
}
// the biggest size at which the text fits the column in so many lines; past the smallest, the rest is cut with «…»
function fit(x, text, weight, sizes, most) {
  let lines = [], size = 0;
  for (size of sizes) {
    x.font = `${weight} ${size}px "Readex Pro", sans-serif`;
    lines = wrap(x, text, ROOM);
    if (lines.length <= most && lines.every((l) => x.measureText(l).width <= ROOM)) return { lines, size };
  }
  const cut = lines.slice(0, most).map((l) => { let t = l; while (t && x.measureText(t).width > ROOM) t = t.slice(0, -1); return t; });
  if (lines.length > most) cut[most - 1] = cut[most - 1].replace(/\s*\S+$/, '') + '…';
  return { lines: cut, size };
}

export async function drawCover({ title, sub, en }, kind) {
  await Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 40px "Readex Pro"`, 'عربي Abc')));
  const cv = canvas(), x = cv.getContext('2d');
  x.drawImage(await load('/og/base.jpg'), 0, 0, W, H);
  x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
  const name = (title || '').trim() || kind, line = (sub || '').trim();
  const T = fit(x, name, 700, [104, 92, 78, 66, 56], 2), S = line ? fit(x, line, 400, [30, 27], 2) : { lines: [], size: 0 };
  const lh = T.size * 1.2, sh = S.size * 1.45;
  let y = (H - (46 + 26 + T.lines.length * lh + (line ? 18 + S.lines.length * sh : 0) + 30 + 50)) / 2;
  const pill = (text, right, top, h, size, fill, edge, ink) => {
    x.font = `600 ${size}px "Readex Pro", sans-serif`;
    const w = x.measureText(text).width + 40;
    x.beginPath(); x.roundRect(right - w, top, w, h, h / 2);
    x.fillStyle = fill; x.fill(); x.strokeStyle = edge; x.stroke();
    x.fillStyle = ink; x.fillText(text, right - 20, top + h / 2 + 1);
    return right - w - 12;
  };
  pill('الملخصات الجامدة', RIGHT, y, 46, 22, 'rgba(255,255,255,.06)', 'rgba(255,255,255,.14)', '#cfe7da');
  y += 46 + 26;
  const green = x.createLinearGradient(RIGHT - ROOM, 0, RIGHT, 0);
  green.addColorStop(0, '#34d399'); green.addColorStop(1, '#a3e635');
  x.font = `700 ${T.size}px "Readex Pro", sans-serif`;
  T.lines.forEach((l, i) => { x.fillStyle = i === T.lines.length - 1 ? green : '#fff'; x.fillText(l, RIGHT, y + lh / 2); y += lh; });
  if (line) {
    y += 18; x.fillStyle = '#d4e5dc'; x.font = `400 ${S.size}px "Readex Pro", sans-serif`;
    S.lines.forEach((l) => { x.fillText(l, RIGHT, y + sh / 2); y += sh; });
  }
  y += 30;
  const chip = [50, 24, 'rgba(16,185,129,.1)', 'rgba(74,222,128,.4)', '#eafff3'];
  const left = pill(kind, RIGHT, y, ...chip), e = (en || '').trim();
  if (e && e !== name && x.measureText(e).width + 40 <= left - (RIGHT - ROOM)) pill(e, left, y, ...chip);
  return pack(cv);
}

// the developer's own picture, cut to the card's shape around its middle
export async function ownCover(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = await load(u), cv = canvas(), x = cv.getContext('2d'), k = Math.max(W / im.width, H / im.height);
    x.fillStyle = '#07130d'; x.fillRect(0, 0, W, H);
    x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
    return pack(cv);
  } finally { URL.revokeObjectURL(u); }
}

// what every save of the three upload tools adds; a picture that can't be drawn (offline) never stops the save
export async function withShare(ch, kind) {
  return { ...ch, link: linkFor(ch), cover: ch.coverOwn ? ch.cover : await drawCover(ch, kind).catch(() => ch.cover || '') };
}
