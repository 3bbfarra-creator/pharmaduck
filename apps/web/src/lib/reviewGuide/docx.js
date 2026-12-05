/* «ملف للمشرف» as a Word file (2026-12-05, owner: Word, not .md). The project file is written as simple Markdown
   (projectFile in stepsC.jsx); this turns that Markdown into a small .docx in the browser, zipped with fflate:
   # / ## / ### headings, «- » bullets (two spaces more = one level in), ``` blocks as search strings, | tables |,
   **bold** and [[to write]] (grey italic) inside a line. 2026-12-05: the faculty's template needs a few layout marks,
   each a whole line: «::center x», «::big x» (the title on the cover), «::space», «::pb» (new page), «::toc» (Word's
   table of contents), «::rtl x» and «::rtlh x» (an Arabic paragraph / heading, right to left). */
import { zipSync, strToU8 } from 'fflate';
import { downloadBlob } from './prisma.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// **bold** and [[to write]] inside a line -> runs
function runs(text, base = '', rtl = false) {
  return String(text).split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/).filter(Boolean).map((part) => {
    const bold = /^\*\*[^*]+\*\*$/.test(part);
    const todo = /^\[\[[^\]]+\]\]$/.test(part);
    const t = bold || todo ? part.slice(2, -2) : part;
    const r = `${base}${bold ? '<w:b/><w:bCs/>' : ''}${todo ? '<w:i/><w:color w:val="8A8F8C"/>' : ''}${rtl ? '<w:rtl/>' : ''}`;
    return `<w:r><w:rPr>${r}</w:rPr><w:t xml:space="preserve">${esc(todo ? `[${t}]` : t)}</w:t></w:r>`;
  }).join('');
}
const para = (inner, pPr = '') => `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${inner}</w:p>`;

function table(rows) {
  const cols = rows[0].length;
  const w = Math.floor(9000 / cols);
  const cell = (t, head) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="E6F4EC"/>' : ''}</w:tcPr>${para(runs(t, head ? '<w:b/>' : ''), '<w:spacing w:after="0"/>')}</w:tc>`;
  const border = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="B7C9BF"/>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>${border}</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>`
    + `<w:tblGrid>${rows[0].map(() => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
    + rows.map((r, i) => `<w:tr>${r.map((c) => cell(c, i === 0)).join('')}</w:tr>`).join('') + '</w:tbl>' + para('');
}

function body(md) {
  const lines = String(md).split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const code = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
      out.push(para(`<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">${esc(code.join(' '))}</w:t></w:r>`, '<w:pStyle w:val="Code"/>'));
      continue;
    }
    if (/^\|/.test(l)) {
      const rows = [];
      for (; i < lines.length && /^\|/.test(lines[i]); i++) {
        if (/^\|[\s|:-]+\|?$/.test(lines[i])) continue;   // the |---|---| line
        rows.push(lines[i].replace(/^\||\|$/g, '').split('|').map((x) => x.trim()));
      }
      i--;
      if (rows.length) out.push(table(rows));
      continue;
    }
    let m;
    if (l === '::pb') { out.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); continue; }
    if (l === '::space') { out.push(para('')); continue; }
    if (l === '::toc') {
      out.push(`<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>${runs('[[Word: right-click here ← Update Field (أو References ← Update Table)]]')}<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`);
      continue;
    }
    if ((m = /^::center (.*)/.exec(l))) { out.push(para(runs(m[1]), '<w:jc w:val="center"/>')); continue; }
    if ((m = /^::big (.*)/.exec(l))) { out.push(para(runs(m[1], '<w:b/><w:bCs/><w:sz w:val="34"/><w:szCs w:val="34"/><w:color w:val="0B3D2A"/>'), '<w:jc w:val="center"/><w:spacing w:before="240" w:after="240"/>')); continue; }
    if ((m = /^::rtlh (.*)/.exec(l))) { out.push(para(runs(m[1], '<w:b/><w:bCs/><w:sz w:val="32"/><w:szCs w:val="32"/>', true), '<w:bidi/><w:jc w:val="center"/><w:spacing w:after="240"/>')); continue; }
    if ((m = /^::rtl (.*)/.exec(l))) { out.push(para(runs(m[1], '', true), '<w:bidi/><w:jc w:val="both"/>')); continue; }
    if ((m = /^# (.*)/.exec(l))) { out.push(para(runs(m[1]), '<w:pStyle w:val="Heading1"/>')); continue; }
    if ((m = /^## (.*)/.exec(l))) { out.push(para(runs(m[1]), '<w:pStyle w:val="Heading2"/>')); continue; }
    if ((m = /^### (.*)/.exec(l))) { out.push(para(runs(m[1]), '<w:pStyle w:val="Heading3"/>')); continue; }
    if ((m = /^(\s*)- (.*)/.exec(l))) {
      const lvl = Math.floor(m[1].length / 2);
      out.push(para(runs(m[2]), `<w:pStyle w:val="ListBullet"/><w:numPr><w:ilvl w:val="${Math.min(lvl, 1)}"/><w:numId w:val="1"/></w:numPr>`));
      continue;
    }
    if (!l.trim()) continue;
    // a line that is only bold («**PubMed**») labels what follows: keep it on the same page
    out.push(para(runs(l), /^\*\*[^*]+\*\*$/.test(l.trim()) ? '<w:keepNext/>' : ''));
  }
  return out.join('');
}

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${W}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Arial" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:bCs/><w:color w:val="0B3D2A"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:bCs/><w:color w:val="047857"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListBullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F2F5F3"/><w:spacing w:after="160" w:line="240" w:lineRule="auto"/><w:ind w:left="120" w:right="120"/></w:pPr></w:style>
</w:styles>`;
const NUMBERING = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering ${W}><w:abstractNum w:abstractNumId="0">${[0, 1].map((l) => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${l ? '–' : '•'}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${360 + l * 360}" w:hanging="360"/></w:pPr></w:lvl>`).join('')}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

export function mdToDocx(md) {
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${W}><w:body>${body(md)}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const files = {
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/_rels/document.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`,
    'word/document.xml': doc,
    'word/styles.xml': STYLES,
    'word/numbering.xml': NUMBERING
  };
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])));
  return new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

export function downloadDocx(md, name) { downloadBlob(mdToDocx(md), name); }
