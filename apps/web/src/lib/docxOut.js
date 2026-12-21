/* A Quack paper as a Word file (owner, 2026-12-21: «اه لكلهم» — the proposal comes as Word too, so the student can edit
   it after the supervisor's notes). The same markdown as the PDFs (lib/docDraw.js blocksOf): headings, paragraphs,
   bullets, numbered lines and tables, in Times New Roman (Arabic in the same family, right to left). `docx` is loaded
   only when the student downloads. */
import { blocksOf } from '@/lib/docDraw';

export async function saveDocx({ title, cover = [], text, rtl, name }) {
  const D = await import('docx');
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } = D;
  const font = rtl ? { ascii: 'Times New Roman', cs: 'Simplified Arabic', hAnsi: 'Times New Roman' } : 'Times New Roman';
  const run = (t, o = {}) => new TextRun({ text: t, font, size: o.size || 24, bold: o.bold, rightToLeft: rtl, color: o.color });
  const para = (t, o = {}) => new Paragraph({ children: [run(t, o)], bidirectional: rtl, alignment: o.align || (rtl ? AlignmentType.RIGHT : AlignmentType.JUSTIFIED), spacing: { after: 120, line: 360 }, ...(o.extra || {}) });
  const kids = [
    new Paragraph({ children: [run(title, { bold: true, size: 32 })], alignment: AlignmentType.CENTER, bidirectional: rtl, spacing: { after: 240 } }),
    ...cover.map((c) => para(c, { align: AlignmentType.CENTER })),
    para(new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), { align: AlignmentType.CENTER, color: '555555' }),
  ];
  const line = { style: BorderStyle.SINGLE, size: 6, color: '222222' }, none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  let n = 0;
  for (const b of blocksOf(text)) {
    if (b.k !== 'num') n = 0;
    if (b.k === 'sec') kids.push(new Paragraph({ children: [run(b.t, { bold: true, size: 28 })], heading: HeadingLevel.HEADING_1, bidirectional: rtl, spacing: { before: 280, after: 120 } }));
    else if (b.k === 'sub') kids.push(new Paragraph({ children: [run(b.t, { bold: true, size: 26 })], heading: HeadingLevel.HEADING_2, bidirectional: rtl, spacing: { before: 200, after: 100 } }));
    else if (b.k === 'pt') kids.push(para([b.p.h, b.p.t].filter(Boolean).join(': '), { extra: { bullet: { level: 0 } } }));
    else if (b.k === 'num') kids.push(para(`${++n}. ` + [b.p.h, b.p.t].filter(Boolean).join(': '), { extra: { indent: { start: 360 } } }));
    else if (b.k === 'table') {
      const rows = [b.head, ...b.rows].map((r, k) => new TableRow({
        children: r.map((c) => new TableCell({
          children: [new Paragraph({ children: [run(c, { bold: k === 0, size: 20 })], bidirectional: rtl, alignment: c === '■' ? AlignmentType.CENTER : undefined })],
          borders: { top: k === 0 ? line : none, bottom: k === 0 || k === b.rows.length ? line : none, left: none, right: none },
        })),
      }));
      kids.push(new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE }, visuallyRightToLeft: rtl }));
      kids.push(para(''));
    } else kids.push(para(b.t));
  }
  const doc = new Document({ creator: 'PharmaDuck', title, sections: [{ properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, children: kids }] });
  const blob = await Packer.toBlob(doc);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
