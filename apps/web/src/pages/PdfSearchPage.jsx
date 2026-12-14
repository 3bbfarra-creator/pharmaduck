import React, { useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { FileSearch, Upload, Download, Loader2, CircleCheck, CircleAlert, Info, ShieldCheck, Clock, Play, Square } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { planPdf, runPlan, PHONE_NOTE } from '@/lib/pdfSearch';

/* «خلّي الـ PDF بيبحث» (owner, 2026-12-14): /pdf-search, for every visitor, in the side menu. A scanned PDF (or one with
   scanned pages or pictures of text) goes in; the same PDF comes out with a hidden text layer, so search (Ctrl+F),
   select and copy work in any PDF reader. All of it in the browser (lib/pdfSearch.js); nothing is uploaded.
   Up to 100 MB; before reading, the page says how many pages need reading and about how long it will take
   (owner, 2026-12-14: «خلي حد حجم الملف 100 ميجا، وسوي التحذير عشان تحكيله كم هيقعد وقت»). */

const ERR = {
  big: ['الملف أكبر من 100 MB. قسّمه لملفين وجرّب كل واحد لحاله.', 'The file is over 100 MB. Split it in two and try each one.'],
  pdfpass: ['الملف عليه كلمة سر.', 'The file is password-protected.'],
  pdfbad: ['الملف خربان أو مش PDF.', 'The file is damaged or not a PDF.'],
  pdfread: ['المتصفح ما قدر يفتح الملف، جرّب متصفح تاني.', "The browser couldn't open the file. Try another browser."],
  ocrload: ['قارئ الصور ما انحمّل، تأكد من النت وجرّب كمان مرة.', "The text reader didn't load. Check your connection and try again."],
};

const pages = (n) => (n === 1 ? 'صفحة وحدة' : n === 2 ? 'صفحتين' : n <= 10 ? `${n} صفحات` : `${n} صفحة`);
const mins = (n) => (n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتين' : n <= 10 ? `${n} دقايق` : `${n} دقيقة`);
// «حوالي 4 دقايق»: under a minute stays «أقل من دقيقة», long waits round to 5 minutes
const timeAr = (s) => (s < 60 ? 'أقل من دقيقة' : `حوالي ${mins(s < 600 ? Math.ceil(s / 60) : Math.round(s / 300) * 5)}`);
const timeEn = (s) => (s < 60 ? 'under a minute' : `about ${s < 600 ? Math.ceil(s / 60) : Math.round(s / 300) * 5} minutes`);

export default function PdfSearchPage() {
  const { language } = useLanguage();
  const en = language === 'en';
  const L = (ar, e) => (en ? e : ar);
  const T = (s) => (en ? timeEn(s) : timeAr(s));
  // idle | check {name, n, all} | ask {name, plan} | run {name, i, all, left} | done {name, url, st, size} | bad {msg}
  const [st, setSt] = useState({ k: 'idle' });
  const [all, setAll] = useState(false);
  const [langs, setLangs] = useState('auto');
  const busy = useRef(false);
  const stop = useRef(false);
  const plan = useRef(null);
  const base = useRef('');

  const fail = (e) => {
    const m = ERR[(e && e.code) || ''];
    busy.current = false;
    if (e && e.code === 'stopped') { setSt({ k: 'idle' }); return; }
    setSt({ k: 'bad', msg: m ? L(m[0], m[1]) : L('ما زبط، جرّب كمان مرة.', 'Something went wrong. Try again.') });
  };

  const pick = async (file) => {
    if (!file || busy.current) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { setSt({ k: 'bad', msg: L('اختار ملف PDF.', 'Choose a PDF file.') }); return; }
    busy.current = true;
    if (st.url) URL.revokeObjectURL(st.url);
    base.current = file.name.replace(/\.pdf$/i, '').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').trim().slice(0, 80) || 'file';
    setSt({ k: 'check', name: file.name, n: 0, all: 0 });
    try {
      const p = await planPdf(file, { all, onPage: (n, a) => setSt((x) => (x.k === 'check' ? { ...x, n, all: a } : x)) });
      plan.current = p;
      busy.current = false;
      if (!p.need.length) { p.doc.destroy().catch(() => {}); setSt({ k: 'done', name: '', st: { pages: p.pages, ocr: 0, had: p.pages, bad: 0 } }); return; }
      setSt({ k: 'ask', name: file.name, plan: { pages: p.pages, need: p.need.length, secs: p.secs } });
    } catch (e) { fail(e); }
  };

  const go = async () => {
    const p = plan.current;
    if (!p || busy.current) return;
    busy.current = true; stop.current = false;
    setSt({ k: 'run', name: st.name, i: 0, all: p.need.length, left: p.secs, say: '' });
    try {
      const r = await runPlan(p, {
        langs, stop: () => stop.current,
        say: (s) => setSt((x) => (x.k === 'run' ? { ...x, say: /قارئ الصور/.test(s) ? L('عم بحمّل قارئ النصوص (أول مرة بس)…', 'Loading the text reader (first time only)…') : /بجهّز/.test(s) ? L('عم بجهّز الملف…', 'Preparing the file…') : x.say } : x)),
        onPage: (i, a, left) => setSt((x) => (x.k === 'run' ? { ...x, i, all: a, left, say: '' } : x)),
      });
      plan.current = null;
      const url = URL.createObjectURL(new Blob([r.pdf], { type: 'application/pdf' }));
      setSt({ k: 'done', name: base.current + '-searchable.pdf', url, st: r.st, size: r.pdf.length });
    } catch (e) { fail(e); }
    busy.current = false;
  };

  const cancel = () => {
    if (plan.current) plan.current.doc.destroy().catch(() => {});
    plan.current = null;
    setSt({ k: 'idle' });
  };

  const s = st.st || {};
  const off = st.k === 'check' || st.k === 'run';
  const pct = st.k === 'run' && st.all ? Math.round(((st.i - 1) / st.all) * 100) : st.k === 'check' && st.all ? Math.round((st.n / st.all) * 100) : 0;
  const a = st.plan;
  return (
    <div className="pd-bd pd-ps" dir={en ? 'ltr' : 'rtl'}>
      <Helmet><title>{L('خلّي الـ PDF بيبحث', 'Searchable PDF')} | PharmaDuck</title></Helmet>
      <h1><FileSearch size={26} /> {L('خلّي الـ PDF بيبحث', 'Make a PDF searchable')}</h1>
      <p className="pd-bd-dim">{L('عندك ملف ممسوح أو فيه صفحات مصوّرة وما بتقدر تبحث فيه؟ حطه هون، والموقع بيقرا الكلام اللي بالصور وبيرجّعلك نفس الملف، بس صار فيه بحث ونسخ.', 'Got a scanned PDF, or one with photographed pages, that you can’t search? Put it here: the site reads the words in the pictures and gives you the same file back, now searchable and copyable.')}</p>

      <div className="pd-bd-card">
        <label className={`pd-bd-go pd-ps-pick${off || st.k === 'ask' ? ' off' : ''}`}><Upload size={18} /> {L('اختار ملف PDF', 'Choose a PDF')}
          <input type="file" accept="application/pdf,.pdf" hidden disabled={off || st.k === 'ask'} onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; pick(f); }} />
        </label>
        <p className="pd-bd-dim pd-ps-safe">{L('لحد 100 MB.', 'Up to 100 MB.')}</p>
        <div className="pd-bd-f"><span>{L('لغة الملف', 'The file’s language')}</span>
          <div className="pd-bd-seg">
            {[['auto', L('تلقائي', 'Automatic')], ['eng', 'English'], ['ara', L('عربي وإنجليزي', 'Arabic and English')]].map(([k, t]) => <button key={k} type="button" className={langs === k ? 'on' : ''} disabled={st.k === 'run'} onClick={() => setLangs(k)}>{t}</button>)}
          </div>
        </div>
        <label className="pd-ps-all"><input type="checkbox" checked={all} disabled={off || st.k === 'ask'} onChange={(ev) => setAll(ev.target.checked)} /> {L('اقرا كل الصفحات، حتى اللي فيها نص', 'Read every page, even those with text')}</label>
        <p className="pd-bd-dim pd-ps-safe"><ShieldCheck size={15} /> {L('الملف ما بينرفع لأي مكان: كله بيصير على جهازك.', 'Your file is not uploaded anywhere: it all happens on your device.')}</p>
      </div>

      {st.k === 'check' && (
        <div className="pd-bd-card" role="status" aria-live="polite">
          <p><Loader2 size={16} className="spin" /> <b dir="auto">{st.name}</b></p>
          <div className="pd-ps-bar"><i style={{ width: `${pct}%` }} /></div>
          <p className="pd-bd-dim">{st.all ? L(`عم بفحص الصفحات: ${st.n} من ${st.all}`, `Checking the pages: ${st.n} of ${st.all}`) : L('عم بفتح الملف…', 'Opening the file…')}</p>
        </div>
      )}

      {st.k === 'ask' && (
        <div className={`pd-bd-card pd-ps-ask${a.secs >= 180 ? ' long' : ''}`}>
          <p dir="auto"><b>{st.name}</b></p>
          <p className="pd-ps-est"><Clock size={20} /> <span>{L(`بدها ${T(a.secs)}`, `It will take ${T(a.secs)}`)}</span></p>
          <p className="pd-bd-dim">{a.need === a.pages
            ? L(`الملف ${pages(a.pages)}، وكلهم بدهم قراءة.`, `The file has ${a.pages} page${a.pages === 1 ? '' : 's'}, all of them need reading.`)
            : L(`الملف ${pages(a.pages)}: ${pages(a.need)} بدها قراءة، والباقي فيه نص من الأول.`, `The file has ${a.pages} pages: ${a.need} need reading, the rest already have text.`)}</p>
          {a.secs >= 180 && <p className="pd-ps-warn"><CircleAlert size={16} /> {L('وقت طويل: خلّي هاي الصفحة مفتوحة والشاشة شغّالة، والجوال على الشاحن. إذا سكّرتها بيروح الشغل.', 'That’s a long time: keep this page open and the screen on, with your phone charging. Closing it loses the work.')}</p>}
          {PHONE_NOTE && a.secs >= 60 && <p className="pd-bd-dim">{L('عالكمبيوتر بيخلص أسرع بمرتين تقريباً.', 'On a computer it finishes about twice as fast.')}</p>}
          <div className="pd-ps-row">
            <button type="button" className="pd-bd-go" onClick={go}><Play size={17} /> {L('ابدأ', 'Start')}</button>
            <button type="button" className="pd-bd-ghost" onClick={cancel}>{L('إلغاء', 'Cancel')}</button>
          </div>
        </div>
      )}

      {st.k === 'run' && (
        <div className="pd-bd-card" role="status" aria-live="polite">
          <p><Loader2 size={16} className="spin" /> <b dir="auto">{st.name}</b></p>
          <div className="pd-ps-bar"><i style={{ width: `${Math.max(0, pct)}%` }} /></div>
          <p>{st.say || L(`عم بقرا ${st.i} من ${st.all}`, `Reading ${st.i} of ${st.all}`)}</p>
          <p className="pd-bd-dim"><Clock size={14} /> {L(`ضايل ${T(st.left)}`, `${T(st.left)} left`)}</p>
          <p className="pd-bd-dim">{L('خلّي الصفحة مفتوحة لحد ما يخلص.', 'Keep this page open until it finishes.')}</p>
          <button type="button" className="pd-bd-ghost" onClick={() => { stop.current = true; }}><Square size={14} /> {L('وقّف', 'Stop')}</button>
        </div>
      )}

      {st.k === 'bad' && <p className="pd-bd-msg bad"><CircleAlert size={16} /> {st.msg}</p>}

      {st.k === 'done' && (
        <div className="pd-bd-card">
          {s.ocr > 0
            ? <p className="pd-ps-ok"><CircleCheck size={18} /> {L(`خلص: ${pages(s.ocr)} صارت بتبحث.${s.had ? ` (${pages(s.had)} كان فيها نص من الأول.)` : ''}`, `Done: ${s.ocr} page${s.ocr === 1 ? '' : 's'} made searchable${s.had ? `, ${s.had} already had text` : ''}.`)}</p>
            : st.url
              ? <p className="pd-ps-ok"><Info size={18} /> {L('ما لقيت كلام ينقرا بالصفحات الممسوحة.', 'No readable words were found on the scanned pages.')}</p>
              : <p className="pd-ps-ok"><Info size={18} /> {L('ما لقينا صفحات ممسوحة: الملف أصلاً بيبحث. إذا البحث ما بيزبط فيه، علّم «اقرا كل الصفحات» وجرّب كمان مرة.', 'No scanned pages found: the file is already searchable. If search still doesn’t work, tick «Read every page» and try again.')}</p>}
          {s.bad > 0 && <p className="pd-bd-dim">{L(`${pages(s.bad)} ما انقرت.`, `${s.bad} page${s.bad === 1 ? '' : 's'} couldn’t be read.`)}</p>}
          {st.url && <>
            <a className="pd-bd-go" href={st.url} download={st.name}><Download size={18} /> {L('حمّل الـ PDF', 'Download the PDF')}</a>
            <p className="pd-bd-dim"><bdi dir="ltr">{st.name}</bdi> · {(st.size / 1048576).toFixed(1)} MB</p>
            <p className="pd-bd-dim">{L('الكتابة باليد والخطوط الغريبة ممكن ما تنقرا صح، والجداول المعقّدة ممكن ترتيبها يختلف بالنسخ.', 'Handwriting and unusual fonts may not read well, and complex tables may copy out of order.')}</p>
          </>}
        </div>
      )}
    </div>
  );
}
