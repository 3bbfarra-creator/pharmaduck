/* «مساعد مشروع التخرج»: the PRISMA flow diagram drawn from the student's numbers, as an SVG string (English, as it goes
   into the project). Layout follows the PRISMA 2020 flow diagram for new systematic reviews (databases + other methods);
   'scr' uses the wording of PRISMA-ScR ("sources of evidence"). PNG export draws the SVG on a canvas. */
const W = 940, BX = 70, BW = 380, RX = 500, RW = 380, FS = 15, LH = 19;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(text, width) {
  const max = Math.floor(width / (FS * 0.52));
  const out = [];
  String(text).split('\n').forEach((para) => {
    let line = '';
    para.split(' ').forEach((w) => {
      if ((line + ' ' + w).trim().length > max) { if (line) out.push(line); line = w; } else line = (line + ' ' + w).trim();
    });
    out.push(line);
  });
  return out;
}
function box(x, y, w, lines, bold) {
  const h = lines.length * LH + 22;
  const t = lines.map((l, i) => `<text x="${x + 14}" y="${y + 24 + i * LH}" font-size="${FS}"${bold && i === 0 ? ' font-weight="700"' : ''}>${esc(l)}</text>`).join('');
  return { h, svg: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="#222" stroke-width="1.4"/>${t}` };
}
const arrowDown = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - 8}" stroke="#222" stroke-width="1.4"/><path d="M${x - 6},${y2 - 9} L${x + 6},${y2 - 9} L${x},${y2} Z" fill="#222"/>`;
const arrowRight = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2 - 8}" y2="${y}" stroke="#222" stroke-width="1.4"/><path d="M${x2 - 9},${y - 6} L${x2 - 9},${y + 6} L${x2},${y} Z" fill="#222"/>`;

export function prismaSvg(m, opts = {}) {
  const scr = opts.variant === 'scr';
  const n = (x) => `(n = ${Number(x) || 0})`;
  const L = {
    ident: 'Records identified from:',
    screened: scr ? 'Records screened' : 'Records screened',
    excl: 'Records excluded',
    sought: 'Reports sought for retrieval',
    notRet: 'Reports not retrieved',
    assessed: scr ? 'Full-text sources assessed for eligibility' : 'Reports assessed for eligibility',
    exFT: scr ? 'Full-text sources excluded, with reasons:' : 'Reports excluded:',
    incl: scr ? 'Sources of evidence included in review' : 'Studies included in review'
  };
  let y = 70;
  let svg = '';
  const bands = [];

  // identification
  const dbLines = [L.ident].concat(m.dbs.length ? m.dbs.map((d) => `${d.label || d.name} ${n(d.n)}`) : ['Databases (n = 0)']);
  if (m.dbs.length > 1) dbLines.push(`Total ${n(m.identified)}`);
  const b1 = box(BX, y, BW, dbLines.flatMap((l) => wrap(l, BW - 28)), true);
  const r1 = box(RX, y, RW, ['Records removed before screening:', `Duplicate records removed ${n(m.dup)}`]
    .concat(Number(m.auto) ? [`Records marked as ineligible by automation tools ${n(m.auto)}`] : [])
    .concat(Number(m.otherRemoved) ? [`Records removed for other reasons ${n(m.otherRemoved)}`] : []).flatMap((l) => wrap(l, RW - 28)), true);
  const h1 = Math.max(b1.h, r1.h);
  svg += b1.svg + r1.svg + arrowRight(BX + BW, RX, y + Math.min(b1.h, r1.h) / 2);
  bands.push(['Identification', y, y + h1]);
  let prevBottom = y + b1.h;
  y += h1 + 44;

  // screening
  const sY = y;
  const rows = [
    [[`${L.screened} ${n(m.screened)}`], [`${L.excl} ${n(m.exTA)}`]],
    [[`${L.sought} ${n(m.sought)}`], [`${L.notRet} ${n(m.notRetrieved)}`]],
    [[`${L.assessed} ${n(m.assessed)}`], [L.exFT].concat(m.reasons.length ? m.reasons.map((r) => `${r.why} ${n(r.n)}`) : ['(no reasons recorded)'])]
  ];
  rows.forEach(([left, right], i) => {
    const bl = box(BX, y, BW, left.flatMap((l) => wrap(l, BW - 28)));
    const br = box(RX, y, RW, right.flatMap((l) => wrap(l, RW - 28)), i === 2);
    svg += arrowDown(BX + BW / 2, prevBottom, y) + bl.svg + br.svg + arrowRight(BX + BW, RX, y + bl.h / 2);
    prevBottom = y + bl.h;
    y += Math.max(bl.h, br.h) + 34;
  });
  bands.push(['Screening', sY, y - 34]);

  // included
  const iY = y + 10;
  const incLines = [`${L.incl} ${n(m.included)}`];
  if (!scr && m.reports && Number(m.reports) !== Number(m.included)) incLines.push(`Reports of included studies ${n(m.reports)}`);
  const bi = box(BX, iY, BW, incLines.flatMap((l) => wrap(l, BW - 28)), true);
  svg += arrowDown(BX + BW / 2, prevBottom, iY) + bi.svg;
  bands.push(['Included', iY, iY + bi.h]);
  y = iY + bi.h;

  // other methods (citation searching, websites…), when there were any
  let width = W;
  if (Number(m.other)) {
    const OX = W + 30, OW = 300;
    width = OX + OW + 30;
    const o1 = box(OX, 70, OW, ['Records identified from other methods (citation searching, websites)', n(m.other)].flatMap((l) => wrap(l, OW - 28)), true);
    const o2Y = sY + 0;
    const o2 = box(OX, o2Y, OW, [`Reports assessed for eligibility ${n(m.otherAssessed)}`, `Reports not retrieved ${n(m.otherNotRetrieved)}`, `Reports excluded ${n(m.otherExcluded)}`].flatMap((l) => wrap(l, OW - 28)));
    svg += o1.svg + arrowDown(OX + OW / 2, 70 + o1.h, o2Y) + o2.svg;
    svg += `<rect x="${OX}" y="18" width="${OW}" height="34" rx="6" fill="#d9d9d9"/><text x="${OX + OW / 2}" y="41" text-anchor="middle" font-size="15" font-weight="700">${scr ? 'Other sources of evidence' : 'Identification of studies via other methods'}</text>`;
    const midY = iY + bi.h / 2;
    svg += `<polyline points="${OX + OW / 2},${o2Y + o2.h} ${OX + OW / 2},${midY} ${BX + BW + 8},${midY}" fill="none" stroke="#222" stroke-width="1.4"/><path d="M${BX + BW + 9},${midY - 6} L${BX + BW + 9},${midY + 6} L${BX + BW},${midY} Z" fill="#222"/>`;
  }

  const H = y + 70;
  const bandSvg = bands.map(([t, a, b]) => {
    const cy = (a + b) / 2;
    const need = t.length * 9 + 24;                       // the rotated word must fit inside its band
    if (b - a < need) { a = cy - need / 2; b = cy + need / 2; }
    return `<rect x="14" y="${a}" width="36" height="${b - a}" rx="6" fill="#9cc3e6"/><text transform="translate(37 ${cy}) rotate(-90)" text-anchor="middle" font-size="15" font-weight="700" fill="#10304f">${t}</text>`;
  }).join('');
  const head = `<rect x="${BX}" y="18" width="${BW + RW + (RX - BX - BW)}" height="34" rx="6" fill="#f4d58d"/><text x="${BX + (BW + RW + RX - BX - BW) / 2}" y="41" text-anchor="middle" font-size="16" font-weight="700">${scr ? 'Identification of sources of evidence via databases' : 'Identification of studies via databases and registers'}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}" font-family="Arial, Helvetica, sans-serif" fill="#111"><rect width="100%" height="100%" fill="#fff"/>${head}${bandSvg}${svg}</svg>`;
}

/* SVG string -> PNG download (2× for print) */
export function downloadSvgAsPng(svg, name) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width * 2; c.height = img.height * 2;
      const g = c.getContext('2d');
      g.scale(2, 2); g.drawImage(img, 0, 0);
      c.toBlob((b) => { if (!b) return reject(new Error('png')); downloadBlob(b, name); resolve(); }, 'image/png');
    };
    img.onerror = reject;
    img.src = url;
  });
}
export function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export function downloadText(text, name, type = 'text/plain;charset=utf-8') { downloadBlob(new Blob([text], { type }), name); }
