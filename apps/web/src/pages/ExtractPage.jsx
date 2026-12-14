import React, { useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { FileText, Upload, Copy, Download, Sparkles, Trash2, Loader2, CircleCheck, CircleAlert, Info } from 'lucide-react';
import { useTw } from '@/lib/tweaks';
import { readFile } from '@/lib/builder/read';
import { CHAL_PROMPT } from '@/lib/builder/chalPrompt';

/* «استخرج النصوص» (owner, 2026-12-14: «بنقدر نسوي أداة انها تقرأ الملفات تبعون الشباتر والامتحانات وتستخرجهم كنصوص؟ عشان
   يكون أسهل عالمطورين»): /dev/extract, for every developer. Slides and past exams (.pdf, .pptx, .docx, .txt, screenshots)
   are read in the browser with lib/builder/read.js — pdf.js for text, Tesseract OCR for scanned pages and pictures —
   and come out as one text with the file, the slide / page number and its title on every part, which the
   «برومبت التحدي» needs for its «· شريحة N». «البرومبت مع النصوص» is one .md file to hand an AI: the prompt, then the
   material. Nothing leaves the device. */

const EXAM = /(final|mid|quiz|exam|past|فاينل|ميد|نصفي|كويز|امتحان|سابق|اختبار)/i;
const kindOf = (f) => (EXAM.test(f.name) || /^image\//.test(f.type || '') ? 'exam' : 'slides');
const KIND = { slides: 'سلايدات', exam: 'امتحان سابق' };
const ERR = { pdfpass: 'الملف عليه كلمة سر.', pdfbad: 'الملف خربان أو مش PDF.', type: 'نوع ملف ما بنقراه.', ocrload: 'قارئ الصور ما انحمّل، تأكد من النت.', chunk: 'الموقع تحدّث، حدّث الصفحة وجرّب.' };

// the slide fonts' own bullet glyphs (Wingdings, private-use letters) and stray bullet marks are taken out
const tidy = (t) => String(t || '').replace(/[\uF000-\uF8FF]/g, '').replace(/^[\s•●○◦▪▫■□➢➤►▶✓✔·*-]+/, '').replace(/\s+/g, ' ').trim();
function asText(f) {
  const isExam = f.kind === 'exam', unit = isExam ? 'صفحة' : 'شريحة';
  const parts = (f.pages || []).map((p) => {
    const body = [
      ...p.lines.map((l) => [tidy(l.num ? l.raw || l.t : l.t), Math.min(2, l.lvl || 0)]).filter(([t]) => t).map(([t, lv]) => `${'  '.repeat(lv)}- ${t}`),
      ...(p.tables || []).flatMap((t) => [''].concat(t.map((r) => `| ${r.join(' | ')} |`))),
    ].join('\n');
    return body.trim() || p.title ? `## ${unit} ${p.n}${p.title ? `: ${tidy(p.title)}` : ''}\n${body}`.trim() : '';
  }).filter(Boolean);
  return `# ${f.name} (${KIND[f.kind]})\n\n${parts.join('\n\n')}`;
}
const save = (text, name, type) => {
  const b = new Blob([text], { type }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
};
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
  try { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch { return false; }
}

export default function ExtractPage() {
  const { dev } = useTw();
  const [files, setFiles] = useState([]);   // {id, name, type, kind, file, st: wait|read|done|bad, say, pages, err, ocr}
  const [msg, setMsg] = useState('');
  const busy = useRef(false);
  const seq = useRef(0);
  if (!dev) return <Navigate to="/" replace />;

  const up = (id, x) => setFiles((l) => l.map((f) => (f.id === id ? { ...f, ...x } : f)));
  const run = async (list) => {
    if (busy.current) return;
    busy.current = true;
    for (const f of list) {
      up(f.id, { st: 'read', say: 'عم بقرا…' });
      try {
        const pages = await readFile(f.file, (s) => up(f.id, { say: s }), (n, all, isOcr) => up(f.id, { say: `${isOcr ? 'عم بقرا كصورة' : 'عم بقرا'} صفحة ${n} من ${all}…` }));
        up(f.id, { st: 'done', say: '', pages, ocr: (pages.note && pages.note.ocr) || 0, file: null });
      } catch (e) {
        up(f.id, { st: 'bad', say: '', err: ERR[(e && e.code) || (e && e.message)] || 'ما زبطت قراءته.', file: null });
      }
    }
    busy.current = false;
    setFiles((l) => { const rest = l.filter((f) => f.st === 'wait'); if (rest.length) setTimeout(() => run(rest), 0); return l; });
  };
  const add = (fl) => {
    const list = Array.from(fl || []).map((file) => ({ id: ++seq.current, name: file.name, type: file.type, kind: kindOf(file), file, st: 'wait' }));
    if (!list.length) return;
    setFiles((l) => [...l, ...list]);
    setTimeout(() => run(list), 0);
  };

  const done = files.filter((f) => f.st === 'done');
  // slides first, then exams, each in the order given
  const text = [...done.filter((f) => f.kind === 'slides'), ...done.filter((f) => f.kind === 'exam')].map(asText).join('\n\n---\n\n');
  const withPrompt = `${CHAL_PROMPT.trim()}\n\n---\n\n# المادة المرفقة\n\nهاي نصوص سلايدات المادة والامتحانات السابقة، مستخرجة من ملفاتها. كل جزء عليه اسم الملف ورقم الشريحة أو الصفحة: استعمله لـ «· شريحة N».\n\n${text}\n`;
  const nOcr = done.reduce((a, f) => a + (f.ocr || 0), 0);
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 4000); };

  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>استخرج النصوص | PharmaDuck</title></Helmet>
      <h1>استخرج النصوص من الملفات</h1>
      <p className="pd-bd-dim">حط سلايدات المادة والامتحانات السابقة (PDF، PowerPoint، Word، أو صور الشاشة)، والموقع بيطلّع النص منها مع رقم كل شريحة وصفحة. الصفحات الممسوحة والصور بتنقرا بالـ OCR. كله بيصير على جهازك، وما في إشي بينرفع.</p>

      <div className="pd-bd-card">
        <div className="pd-bd-row">
          <label className="pd-bd-go"><Upload size={16} /> ضيف ملفات<input type="file" multiple hidden accept=".pdf,.pptx,.docx,.txt,.md,image/*" onChange={(ev) => { add(ev.target.files); ev.target.value = ''; }} /></label>
          {files.length > 0 && <button type="button" className="pd-bd-ghost" onClick={() => { if (!busy.current) setFiles([]); }}><Trash2 size={15} /> فضّي القائمة</button>}
        </div>
        {files.length > 0 && (
          <ul className="pd-ext-checks pd-xt-list">
            {files.map((f) => (
              <li key={f.id} className={f.st === 'bad' ? 'bad' : f.st === 'done' ? 'ok' : 'warn'}>
                {f.st === 'done' ? <CircleCheck size={16} className="ok" /> : f.st === 'bad' ? <CircleAlert size={16} className="bad" /> : f.st === 'read' ? <Loader2 size={16} className="spin" /> : <FileText size={16} />}
                <div>
                  <span dir="auto">{f.name}</span>
                  <small>{f.st === 'done' ? `${f.pages.length === 1 ? (f.kind === 'exam' ? 'صفحة وحدة' : 'شريحة وحدة') : `${f.pages.length} ${f.kind === 'exam' ? 'صفحة' : 'شريحة'}`}${f.ocr ? `، منها ${f.ocr} انقرت كصورة` : ''}` : f.st === 'bad' ? f.err : f.say || 'بالدور…'}</small>
                  <div className="pd-bd-seg pd-xt-kind">{Object.keys(KIND).map((k) => <button key={k} type="button" className={f.kind === k ? 'on' : ''} onClick={() => up(f.id, { kind: k })}>{KIND[k]}</button>)}</div>
                </div>
                <button type="button" className="pd-xt-x" aria-label={`شيل ${f.name}`} onClick={() => { if (f.st !== 'read') setFiles((l) => l.filter((x) => x.id !== f.id)); }}><Trash2 size={14} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {done.length > 0 && (
        <div className="pd-bd-card">
          <h3 className="pd-ge-h"><FileText size={16} /> النص</h3>
          <p className="pd-bd-dim">{text.length.toLocaleString('en')} حرف من {done.length} ملف.</p>
          <div className="pd-bd-row">
            <button type="button" className="pd-bd-go" onClick={() => save(withPrompt, 'pharmaduck-challenge-prompt-and-material.md', 'text/markdown;charset=utf-8')}><Sparkles size={16} /> حمّل البرومبت مع النصوص</button>
            <button type="button" className="pd-bd-ghost" onClick={async () => flash((await copy(text)) ? 'انتسخت النصوص.' : 'ما زبط النسخ، حمّلها ملف.')}><Copy size={15} /> انسخ النصوص</button>
            <button type="button" className="pd-bd-ghost" onClick={() => save(text, 'material.txt', 'text/plain;charset=utf-8')}><Download size={15} /> حمّل النصوص</button>
          </div>
          {msg && <p className="pd-bd-msg ok" role="status">{msg}</p>}
          <ul className="pd-ext-checks">
            <li className="warn"><Info size={16} className="warn" /><div><span>«البرومبت مع النصوص» ملف واحد: اعطيه للذكاء الاصطناعي، وهو بيرجّعلك ملف التحدي. ارفعه من <Link to="/dev/upload/challenge">ارفع تحدي من برّا الموقع</Link>.</span></div></li>
            {nOcr > 0 && <li className="warn"><Info size={16} className="warn" /><div><span>{nOcr} صفحة انقرت كصورة. علامات الطالب (دوائر، صح) والكتابة باليد ما بتنقرا، فإذا بدك الذكاء يشوف الجواب المعلَّم، ارفقله صور الامتحان كمان.</span></div></li>}
          </ul>
          <textarea className="pd-xt-text" dir="auto" readOnly value={text} aria-label="النص المستخرج" />
        </div>
      )}
    </div>
  );
}
