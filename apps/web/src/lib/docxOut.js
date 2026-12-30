/* A Quack paper as a Word file (owner, 2026-12-21: «اه لكلهم» — the proposal comes as Word too, so the student can edit
   it after the supervisor's notes). The same markdown as the PDFs (lib/docDraw.js blocksOf): headings, paragraphs,
   bullets, numbered lines and tables, in Times New Roman (Arabic in the same family, right to left). `docx` is loaded
   only when the student downloads. */
import { blocksOf } from '@/lib/docDraw';
import { ltrBits } from '@/lib/ltr';
import { desOf, inkOf, isAr } from '@/lib/duckDesigns';

// the paper's design (lib/duckDesigns.js PRO) in Word's own terms: typeface, heading and table styles
const WORD = {
  classic: { font: 'Times New Roman', ar: 'Simplified Arabic', sec: 'plain', table: 'rules' }, band: { font: 'Calibri', ar: 'Arial', sec: 'under', table: 'fill', left: 1 },
  side: { font: 'Cambria', ar: 'Traditional Arabic', sec: 'bar', table: 'zebra', left: 1 }, cover: { font: 'Georgia', ar: 'Simplified Arabic', sec: 'center', table: 'rules', cover: 1 },
  journal: { font: 'Garamond', ar: 'Traditional Arabic', sec: 'block', table: 'zebra', left: 1 }, modern: { font: 'Arial', ar: 'Arial', sec: 'plain', table: 'fill', left: 1 },
};

// blocks: instead of the markdown (lib/duckConvert.js: a student's own file), pictures included ({ k: 'img', bytes, w, h });
// auto: no title page, and every paragraph takes its own direction · pages: [{ bytes, w, h }] one picture to a page
const AR = /[\u0600-\u06FF]/g;
export async function docxBlob({ title, cover = [], text, blocks, auto = false, pages = null, rtl: rtl0, des = '' }) {
  let rtl = rtl0;
  const key = auto ? 'classic' : desOf('pro', des), W = WORD[key], ink = key === 'classic' ? undefined : inkOf(des).slice(1);
  // a light tint of the ink, for fills
  const tint = ink && ink.match(/../g).map((x) => Math.round(255 - (255 - parseInt(x, 16)) * 0.13).toString(16).padStart(2, '0')).join('').toUpperCase();
  const D = await import('docx');
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun } = D;
  const fontOf = () => rtl ? { ascii: W.font, cs: W.ar, hAnsi: W.font } : W.font;
  const run = (t, o = {}) => new TextRun({ text: t, font: fontOf(), size: o.size || 24, bold: o.bold, rightToLeft: o.rtl ?? rtl, color: o.color });
  // an isolated name (coverLines) is a run of its own, in its own direction
  // …and so is an equation or a number with its unit in an Arabic line (lib/ltr.js); U+200E keeps a range that starts with a digit from turning around
  const runs = (t, o) => (String(t).includes('\u2068') ? String(t) : ltrBits(t)).split(/([\u2066\u2068][^\u2069]*\u2069)/).filter(Boolean).map((x) => (/^[\u2066\u2068]/.test(x) ? run(isAr(x) ? x.slice(1, -1) : `\u200E${x.slice(1, -1)}\u200E`, { ...o, rtl: isAr(x) }) : run(x, o)));
  const para = (t, o = {}) => new Paragraph({ children: runs(t, o), bidirectional: rtl, alignment: o.align || (rtl ? AlignmentType.RIGHT : AlignmentType.JUSTIFIED), spacing: { after: 120, line: 360 }, ...(o.extra || {}) });
  const side = !W.left ? AlignmentType.CENTER : rtl ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const pic = (b, max) => { const w = Math.min(max, b.w); return new Paragraph({ children: [new ImageRun({ type: 'jpg', data: b.bytes, transformation: { width: Math.round(w), height: Math.round((w * b.h) / b.w) } })], alignment: AlignmentType.CENTER, spacing: { after: auto ? 160 : 0 } }); };
  const kids = auto || pages ? [] : [
    new Paragraph({ children: [run(title, { bold: true, size: W.cover ? 48 : W.left ? 40 : 32, color: ink })], alignment: side, bidirectional: rtl, spacing: { before: W.cover ? 4200 : 0, after: W.cover ? 1200 : 240 }, ...(W.left ? { border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: ink, space: 8 } } } : {}) }),
    ...cover.map((c) => para(c, { align: side })),
    para(new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), { align: side, color: '555555', extra: W.cover ? { spacing: { after: 0 } } : undefined }),
    ...(W.cover ? [new Paragraph({ children: [new D.PageBreak()] })] : []),
  ];
  const line = { style: BorderStyle.SINGLE, size: 6, color: '222222' }, none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const secStyle = () => ({
    under: { border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: ink, space: 4 } } },
    bar: { border: { [rtl ? 'right' : 'left']: { style: BorderStyle.SINGLE, size: 36, color: ink, space: 8 } } },
    block: { shading: { type: D.ShadingType.CLEAR, fill: tint, color: 'auto' } },
    center: { alignment: AlignmentType.CENTER },
  }[W.sec] || {});
  let n = 0;
  for (const b of pages ? [] : blocks || blocksOf(text)) {
    if (auto) rtl = isAr(b.k === 'table' ? b.rows.flat().join(' ') : b.t || (b.p && `${b.p.h} ${b.p.t}`));
    if (b.k === 'img') { kids.push(pic(b, 600)); continue; }
    if (b.k !== 'num') n = 0;
    if (b.k === 'sec') kids.push(new Paragraph({ children: [run(b.t, { bold: true, size: 28, color: ink || '000000' })], heading: HeadingLevel.HEADING_1, bidirectional: rtl, keepNext: true, spacing: { before: 280, after: 120 }, ...secStyle() }));
    else if (b.k === 'sub') kids.push(new Paragraph({ children: [run(b.t, { bold: true, size: 26, color: ink || '000000' })], heading: HeadingLevel.HEADING_2, bidirectional: rtl, keepNext: true, spacing: { before: 200, after: 100 } }));
    else if (b.k === 'pt') kids.push(para([b.p.h, b.p.t].filter(Boolean).join(': '), { extra: { bullet: { level: 0 } } }));
    else if (b.k === 'num') kids.push(para(`${++n}. ` + [b.p.h, b.p.t].filter(Boolean).join(': '), { extra: { indent: { start: 360 } } }));
    else if (b.k === 'table') {
      const whole = b.rows.some((r) => r.includes('■'));   // a timetable stays on one page
      const rows = [b.head, ...b.rows].map((r, k) => new TableRow({
        cantSplit: whole, tableHeader: k === 0,
        children: r.map((c) => new TableCell({
          margins: { top: 60, bottom: 60, left: 100, right: 100 },
          children: [new Paragraph({ children: runs(c, { bold: k === 0, size: 20, color: k === 0 && W.table === 'fill' ? 'FFFFFF' : k === 0 ? ink : undefined }), bidirectional: rtl, keepNext: whole && k < b.rows.length, alignment: c === '■' ? AlignmentType.CENTER : undefined })],
          ...(W.table !== 'rules' && (k === 0 || (W.table === 'zebra' && k % 2 === 0)) ? { shading: { type: D.ShadingType.CLEAR, fill: k === 0 && W.table === 'fill' ? ink : tint, color: 'auto' } } : {}),
          borders: { top: k === 0 ? line : none, bottom: k === 0 || k === b.rows.length ? line : none, left: none, right: none },
        })),
      }));
      kids.push(new Table({ rows, ...(whole ? { columnWidths: b.head.map((_, k) => (k ? Math.floor(6300 / (b.head.length - 1)) : 2700)) } : {}), width: { size: 100, type: WidthType.PERCENTAGE }, visuallyRightToLeft: rtl }));
      kids.push(para(''));
    } else kids.push(para(b.t));
  }
  const margin = { top: 1440, bottom: 1440, left: 1440, right: 1440 };
  const sections = pages
    // the page's own size (points × 20), no margins, its picture a hair smaller so Word adds no empty page
    ? pages.map((p) => ({
      properties: { page: { size: { width: Math.round(Math.min(p.w, p.h) * 20), height: Math.round(Math.max(p.w, p.h) * 20), orientation: p.w > p.h ? D.PageOrientation.LANDSCAPE : D.PageOrientation.PORTRAIT }, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } },
      children: [new Paragraph({ children: [new ImageRun({ type: 'jpg', data: p.bytes, transformation: { width: Math.floor((p.w * 96) / 72) - 2, height: Math.floor((p.h * 96) / 72 * 0.975) } })], spacing: { before: 0, after: 0 } })],
    }))
    : [{ properties: { page: { margin } }, children: kids }];
  return Packer.toBlob(new Document({ creator: 'PharmaDuck', title, sections }));
}
export async function saveDocx(o) {
  const { name } = o;
  const blob = await docxBlob(o);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
