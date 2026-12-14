import React, { useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { FileSearch, Upload, Download, Loader2, CircleCheck, CircleAlert, Info, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { makeSearchable } from '@/lib/pdfSearch';

/* «خلّي الـ PDF بيبحث» (owner, 2026-12-14): /pdf-search, for every visitor, in the side menu. A scanned PDF (or one with
   scanned pages or pictures of text) goes in; the same PDF comes out with a hidden text layer, so search (Ctrl+F),
   select and copy work in any PDF reader. All of it in the browser (lib/pdfSearch.js); nothing is uploaded. */

const ERR = {
  big: ['الملف كبير كثير (أكثر من 80 MB).', 'The file is too big (over 80 MB).'],
  pdfpass: ['الملف عليه كلمة سر.', 'The file is password-protected.'],
  pdfbad: ['الملف خربان أو مش PDF.', 'The file is damaged or not a PDF.'],
  pdfread: ['المتصفح ما قدر يفتح الملف، جرّب متصفح تاني.', "The browser couldn't open the file. Try another browser."],
  ocrload: ['قارئ الصور ما انحمّل، تأكد من النت وجرّب كمان مرة.', "The text reader didn't load. Check your connection and try again."],
};

const pages = (n) => (n === 1 ? 'صفحة وحدة' : n === 2 ? 'صفحتين' : n <= 10 ? `${n} صفحات` : `${n} صفحة`);

export default function PdfSearchPage() {
  const { language } = useLanguage();
  const en = language === 'en';
  const L = (ar, e) => (en ? e : ar);
  const [st, setSt] = useState({ k: 'idle' });   // idle | run {name, n, all} | done {name, url, st, size} | bad {msg}
  const [all, setAll] = useState(false);
  const [langs, setLangs] = useState('auto');
  const busy = useRef(false);

  const go = async (file) => {
    if (!file || busy.current) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { setSt({ k: 'bad', msg: L('اختار ملف PDF.', 'Choose a PDF file.') }); return; }
    busy.current = true;
    if (st.url) URL.revokeObjectURL(st.url);
    setSt({ k: 'run', name: file.name, n: 0, all: 0, say: L('عم بفتح الملف…', 'Opening the file…') });
    try {
      const r = await makeSearchable(file, {
        all, langs,
        say: (s) => setSt((x) => (x.k === 'run' ? { ...x, say: /قارئ الصور/.test(s) ? L('عم بحمّل قارئ النصوص (أول مرة بس)…', 'Loading the text reader (first time only)…') : x.say } : x)),
        onPage: (n, a) => setSt((x) => (x.k === 'run' ? { ...x, n, all: a, say: L(`صفحة ${n} من ${a}`, `Page ${n} of ${a}`) } : x)),
      });
      const url = URL.createObjectURL(new Blob([r.pdf], { type: 'application/pdf' }));
      setSt({ k: 'done', name: file.name.replace(/\.pdf$/i, '').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').trim().slice(0, 80) + '-searchable.pdf', url, st: r.st, size: r.pdf.length });
    } catch (e) {
      const m = ERR[(e && e.code) || ''];
      setSt({ k: 'bad', msg: m ? L(m[0], m[1]) : L('ما زبط، جرّب كمان مرة.', 'Something went wrong. Try again.') });
    }
    busy.current = false;
  };

  const s = st.st || {};
  const pct = st.k === 'run' && st.all ? Math.round((st.n / st.all) * 100) : 0;
  return (
    <div className="pd-bd pd-ps" dir={en ? 'ltr' : 'rtl'}>
      <Helmet><title>{L('خلّي الـ PDF بيبحث', 'Searchable PDF')} | PharmaDuck</title></Helmet>
      <h1><FileSearch size={26} /> {L('خلّي الـ PDF بيبحث', 'Make a PDF searchable')}</h1>
      <p className="pd-bd-dim">{L('عندك ملف ممسوح أو فيه صفحات مصوّرة وما بتقدر تبحث فيه؟ حطه هون، والموقع بيقرا الكلام اللي بالصور وبيرجّعلك نفس الملف، بس صار فيه بحث ونسخ.', 'Got a scanned PDF, or one with photographed pages, that you can’t search? Put it here: the site reads the words in the pictures and gives you the same file back, now searchable and copyable.')}</p>

      <div className="pd-bd-card">
        <label className={`pd-bd-go pd-ps-pick${st.k === 'run' ? ' off' : ''}`}><Upload size={18} /> {L('اختار ملف PDF', 'Choose a PDF')}
          <input type="file" accept="application/pdf,.pdf" hidden disabled={st.k === 'run'} onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; go(f); }} />
        </label>
        <div className="pd-bd-f"><span>{L('لغة الملف', 'The file’s language')}</span>
          <div className="pd-bd-seg">
            {[['auto', L('تلقائي', 'Automatic')], ['eng', 'English'], ['ara', L('عربي وإنجليزي', 'Arabic and English')]].map(([k, t]) => <button key={k} type="button" className={langs === k ? 'on' : ''} disabled={st.k === 'run'} onClick={() => setLangs(k)}>{t}</button>)}
          </div>
        </div>
        <label className="pd-ps-all"><input type="checkbox" checked={all} disabled={st.k === 'run'} onChange={(ev) => setAll(ev.target.checked)} /> {L('اقرا كل الصفحات، حتى اللي فيها نص', 'Read every page, even those with text')}</label>
        <p className="pd-bd-dim pd-ps-safe"><ShieldCheck size={15} /> {L('الملف ما بينرفع لأي مكان: كله بيصير على جهازك.', 'Your file is not uploaded anywhere: it all happens on your device.')}</p>
      </div>

      {st.k === 'run' && (
        <div className="pd-bd-card" role="status" aria-live="polite">
          <p><Loader2 size={16} className="spin" /> <b dir="auto">{st.name}</b></p>
          <div className="pd-ps-bar"><i style={{ width: `${pct}%` }} /></div>
          <p className="pd-bd-dim">{st.say}</p>
          <p className="pd-bd-dim">{L('الصفحة الممسوحة بتاخد كم ثانية. خلّي الصفحة مفتوحة لحد ما يخلص.', 'A scanned page takes a few seconds. Keep this page open until it finishes.')}</p>
        </div>
      )}

      {st.k === 'bad' && <p className="pd-bd-msg bad"><CircleAlert size={16} /> {st.msg}</p>}

      {st.k === 'done' && (
        <div className="pd-bd-card">
          {s.ocr > 0
            ? <p className="pd-ps-ok"><CircleCheck size={18} /> {L(`خلص: ${pages(s.ocr)} صارت بتبحث.${s.had ? ` (${pages(s.had)} كان فيها نص من الأول.)` : ''}`, `Done: ${s.ocr} page${s.ocr === 1 ? '' : 's'} made searchable${s.had ? `, ${s.had} already had text` : ''}.`)}</p>
            : <p className="pd-ps-ok"><Info size={18} /> {L('ما لقينا صفحات ممسوحة: الملف أصلاً بيبحث. إذا البحث ما بيزبط فيه، علّم «اقرا كل الصفحات» وجرّب كمان مرة.', 'No scanned pages found: the file is already searchable. If search still doesn’t work, tick «Read every page» and try again.')}</p>}
          {s.bad > 0 && <p className="pd-bd-dim">{L(`${pages(s.bad)} ما انقرت.`, `${s.bad} page${s.bad === 1 ? '' : 's'} couldn’t be read.`)}</p>}
          <a className="pd-bd-go" href={st.url} download={st.name}><Download size={18} /> {L('حمّل الـ PDF', 'Download the PDF')}</a>
          <p className="pd-bd-dim"><bdi dir="ltr">{st.name}</bdi> · {(st.size / 1048576).toFixed(1)} MB</p>
          <p className="pd-bd-dim">{L('الكتابة باليد والخطوط الغريبة ممكن ما تنقرا صح، والجداول المعقّدة ممكن ترتيبها يختلف بالنسخ.', 'Handwriting and unusual fonts may not read well, and complex tables may copy out of order.')}</p>
        </div>
      )}
    </div>
  );
}
