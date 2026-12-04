import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Helmet } from 'react-helmet';
import { GraduationCap, ArrowLeft, ArrowRight, RotateCcw, CircleHelp, X, Send } from 'lucide-react';
import { ThemeToggle } from './HomePage.jsx';
import { REVIEW_TYPES, FRAMEWORKS } from '@/lib/reviewGuide/types.js';
import { prismaMath } from '@/lib/reviewGuide/checks.js';
import { SYNTHESIS, outline, FAQ, askHelper } from '@/lib/reviewGuide/writing.js';
import { TOOLS } from '@/lib/reviewGuide/appraisal.js';
import { StepProject, StepQuestion, StepCriteria } from './reviewGuide/stepsA.jsx';
import { StepSearch, StepScreen } from './reviewGuide/stepsB.jsx';
import { StepAppraise, StepSynth, StepWrite } from './reviewGuide/stepsC.jsx';

/* «مساعد مشروع التخرج» (2026-12-03, owner's request): graduation projects here are reviews (systematic, scoping and
   the like), so this walks a student through one, step by step, even one who does not know where to start. Each step:
   what it means in plain words, an example, the fields, «مش متأكد؟» help, and checks that read what was typed and answer
   back (src/lib/reviewGuide/*). The search step also asks PubMed live (counts, MeSH, spelling). No AI service, no
   server: the work is saved on the device (localStorage pd_rg_v1), with a backup file to move it. Test site only for now. */

const KEY = 'pd_rg_v1';
const EMPTY = { v: 1, step: 0, title: '', deadline: '', supervisor: '', team: 0, chooser: {}, type: '', fw: '', q: {}, crit: { inc: [], exc: [] } };

const fwOf = (st) => { const T = REVIEW_TYPES[st.type || 'sr']; return T.fw.includes(st.fw) ? st.fw : T.fw[0]; };
const STEPS = [
  { id: 'project', t: 'بحثك', C: StepProject, done: (s) => !!String(s.title || '').trim() && !!s.type },
  { id: 'question', t: 'السؤال', C: StepQuestion, done: (s) => { const f = FRAMEWORKS[fwOf(s)]; const v = (s.q || {})[fwOf(s)] || {}; return f.parts.filter((p) => p.req).every((p) => String(v[p.k] || '').trim()); } },
  { id: 'criteria', t: 'المعايير والبروتوكول', C: StepCriteria, done: (s) => ((s.crit || {}).inc || []).length > 0 },
  { id: 'search', t: 'البحث', C: StepSearch, done: (s) => ((s.prisma || {}).dbs || []).length > 0 },
  { id: 'screen', t: 'الفرز وPRISMA', C: StepScreen, done: (s) => !!(s.prisma || {}).done, opt: (T) => T.flow === null },
  { id: 'appraise', t: 'الاستخراج والجودة', C: StepAppraise, done: (s) => (s.studies || []).length > 0 && (s.studies || []).every((x) => TOOLS[x.tool] && (x.ans || []).filter(Boolean).length >= TOOLS[x.tool].items.length), opt: (T) => T.appraisal !== 'required' },
  { id: 'synth', t: 'التحليل', C: StepSynth, done: (s) => { const S = SYNTHESIS[REVIEW_TYPES[s.type || 'sr'].synth]; return S.steps.every((_, i) => (s.synthDone || {})[i]); } },
  { id: 'write', t: 'الكتابة والمناقشة', C: StepWrite, done: (s) => outline(s.type || 'sr').every((_, i) => (s.writeDone || {})[i]) }
];
/* the helper's starting questions on each step (texts of FAQ entries) */
const STEP_FAQ = {
  project: ['شو الفرق بين systematic وscoping؟', 'شو يعني نتبع JBI؟', 'كيف أكتب العنوان؟', 'شو أوريه للمشرف بالأول؟'],
  question: ['كيف أصيغ سؤالي؟', 'كيف أكتب العنوان؟'],
  criteria: ['لازم أسجّل بروتوكول الـ scoping؟', 'لازم أسجّل البروتوكول؟', 'شو يعني نتبع JBI؟'],
  search: ['شو هي MeSH؟', 'متى بستعمل AND ومتى OR؟', 'شو بتعمل النجمة *؟', 'بأي قواعد بيانات لازم أبحث؟', 'بقدر أعتمد على Google Scholar؟'],
  screen: ['كيف أحذف المكرر؟', 'شو هو Rayyan؟', 'ما قدرت أجيب النص الكامل لدراسة؟', 'شو هي رسمة PRISMA؟'],
  appraise: ['أي أداة لتقييم الجودة؟'],
  synth: ['بقدر أعمل meta-analysis؟', 'شو معنى I²؟', 'شو هو GRADE؟'],
  write: ['شو أكتب بالـ limitations؟', 'كيف أوثّق المراجع؟', 'كيف أتجنب السرقة الأدبية؟']
};

function load() {
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 1) return { ...EMPTY, ...j }; } catch (e) { /* first visit or blocked storage */ }
  return EMPTY;
}

export default function ReviewGuidePage() {
  const [st, setSt] = useState(load);
  const [ask, setAsk] = useState(false);
  const [reset, setReset] = useState(false);
  const top = useRef(null);
  // saved a moment after each change
  useEffect(() => {
    const t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* storage full or blocked */ } }, 300);
    return () => clearTimeout(t);
  }, [st]);
  const set = (patch, replace) => setSt((o) => (replace ? { ...EMPTY, ...patch } : { ...o, ...patch }));
  const T = REVIEW_TYPES[st.type || 'sr'];
  const i = Math.min(Math.max(0, st.step || 0), STEPS.length - 1);
  const S = STEPS[i];
  const go = (n) => {
    set({ step: Math.min(Math.max(0, n), STEPS.length - 1) });
    requestAnimationFrame(() => top.current && top.current.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const needType = i >= 1 && !st.type;
  const doneCount = STEPS.filter((x) => x.done(st)).length;

  return (
    <section className="pd pd-home2 rg" dir="rtl">
      <Helmet><title>مساعد مشروع التخرج | PharmaDuck</title></Helmet>
      <style>{CSS}</style>
      <div className="pd-wrap">
        <div className="pd-home-top">
          <span className="pd-badge"><i aria-hidden="true" />{doneCount} من {STEPS.length} خطوات</span>
          <ThemeToggle />
        </div>
        <h1 className="pd-h1 home rg-title"><GraduationCap size={34} aria-hidden="true" /> مساعد مشروع التخرج</h1>
        <p className="pd-lead">من العنوان لحد المناقشة، خطوة بخطوة (JBI افتراضياً) — للمراجعات المنهجية والاستكشافية وكل أنواعها.{st.type ? <> مشروعك: <b>{REVIEW_TYPES[st.type].ar}</b>.</> : null}</p>
      </div>

      <div className="rg-wrap" ref={top}>
        <nav className="rg-dots" aria-label="الخطوات">
          {STEPS.map((x, k) => (
            <button key={x.id} type="button" aria-current={k === i ? 'step' : undefined} className={`${k === i ? 'cur' : ''}${x.done(st) ? ' done' : ''}${x.opt && x.opt(T) ? ' opt' : ''}`} onClick={() => go(k)}>
              <i>{k + 1}</i><span>{x.t}</span>
            </button>
          ))}
        </nav>

        <div className="rg-card">
          <div className="rg-step-h">
            <span>الخطوة {i + 1} من {STEPS.length}{S.opt && S.opt(T) ? ' · اختيارية لنوع مراجعتك' : ''}</span>
            <h2>{S.t}</h2>
          </div>
          {needType
            ? <div className="rg-need">لسا ما اخترت نوع المراجعة — كل الخطوات الجاية بتعتمد عليه. <button type="button" className="rg-go" onClick={() => go(0)}>اختار النوع</button></div>
            : <S.C st={st} set={set} go={go} />}
          {!S.done(st) && !needType && i < STEPS.length - 1 && <div className="rg-dim rg-later">لسا في أشياء ناقصة هون — بتقدر تكمّل وترجعلها بأي وقت.</div>}
        </div>

        <div className="rg-foot">
          {!reset
            ? <button type="button" className="rg-mini" onClick={() => setReset(true)}><RotateCcw size={14} aria-hidden="true" /> ابدأ مشروع جديد</button>
            : <span className="rg-confirm">رح يمسح كل شغلك على هاد الجهاز. متأكد؟ <button type="button" className="rg-mini bad" onClick={() => { set(EMPTY, true); setReset(false); }}>آه امسح</button><button type="button" className="rg-mini" onClick={() => setReset(false)}>لأ</button></span>}
        </div>
      </div>

      {/* one bar at the bottom: back, where you are, a question, next. Sent to <body> (portal): inside <main> it sat
          under the footer, which comes later in the page and painted over it */}
      {createPortal(<div className="pd rg rg-portal" dir="rtl"><div className="rg-bar">
        <button type="button" className="rg-bar-b" onClick={() => go(i - 1)} disabled={i === 0} aria-label="رجوع"><ArrowRight size={20} aria-hidden="true" /></button>
        <button type="button" className="rg-bar-q" aria-expanded={ask} onClick={() => setAsk(!ask)}>{ask ? <X size={18} aria-hidden="true" /> : <CircleHelp size={18} aria-hidden="true" />} سؤال؟</button>
        <div className="rg-bar-p" aria-hidden="true"><i style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>
        {i < STEPS.length - 1
          ? <button type="button" className="rg-bar-n" onClick={() => go(i + 1)}>{STEPS[i + 1].t} <ArrowLeft size={18} aria-hidden="true" /></button>
          : <span className="rg-bar-n done">آخر خطوة</span>}
      </div>
      {ask && <Helper step={S.id} onClose={() => setAsk(false)} />}</div>, document.body)}
    </section>
  );
}

/* «عندك سؤال؟»: answers from the built-in questions and answers, matched by words (Arabic or English) */
function Helper({ step, onClose }) {
  const [text, setText] = useState('');
  const [asked, setAsked] = useState('');
  const hits = useMemo(() => (asked ? askHelper(asked) : []), [asked]);
  const starters = (STEP_FAQ[step] || []).map((q) => FAQ.find((f) => f.q === q)).filter(Boolean);
  const [open, setOpen] = useState(null);
  const list = asked ? hits : starters;
  return (
    <div className="rg-helper" role="dialog" aria-label="عندك سؤال؟">
      <div className="rg-helper-h"><b>عندك سؤال؟</b><button type="button" aria-label="سكّر" onClick={onClose}><X size={18} aria-hidden="true" /></button></div>
      <form className="rg-helper-f" onSubmit={(e) => { e.preventDefault(); setAsked(text); setOpen(0); }}>
        <input dir="auto" value={text} onChange={(e) => setText(e.target.value)} placeholder="مثلاً: كيف أحذف المكرر؟" />
        <button type="submit" aria-label="اسأل"><Send size={16} aria-hidden="true" /></button>
      </form>
      {!asked && <div className="rg-dim">أسئلة شائعة بهاي الخطوة:</div>}
      {asked && !hits.length && <div className="rg-dim">ما لقيت جواب جاهز لسؤالك. جرّب كلمات تانية (متل: مكرر، MeSH، جودة، PRISMA)، أو اسأل مشرفك.</div>}
      {list.map((f, k) => (
        <div key={f.q} className="rg-faq">
          <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>{f.q}</button>
          {open === k && <p>{f.a}</p>}
        </div>
      ))}
    </div>
  );
}

const CSS = `
.rg .pd-wrap{padding-bottom:0}
.rg-portal{position:static!important;min-height:0!important;padding:0!important;margin:0!important;background:none!important}
.rg .rg-title{display:flex;align-items:center;gap:10px}
.rg .rg-wrap{max-width:860px;margin:0 auto;padding:6px 16px 120px;display:flex;flex-direction:column;gap:14px}
.rg .rg-dots{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:none}
.rg .rg-dots::-webkit-scrollbar{display:none}
.rg .rg-dots button{flex:none;display:flex;align-items:center;gap:6px;padding:6px 12px 6px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font-size:13px;opacity:.75}
.rg .rg-dots button i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:rgba(255,255,255,.1)}
.rg .rg-dots button.done{opacity:1}.rg .rg-dots button.done i{background:#34d399;color:#06110C}
.rg .rg-dots button.cur{opacity:1;border-color:#34d399;background:rgba(52,211,153,.12)}
.rg .rg-dots button.opt span::after{content:' ·';opacity:.5}
.rg .rg-card{padding:18px;border-radius:24px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:12px}
.rg .rg-step-h span{font-size:12.5px;opacity:.65}.rg .rg-step-h h2{margin:2px 0 0;font-size:22px;font-weight:700}
.rg .rg-explain,.rg .rg-example,.rg .rg-note,.rg .rg-need{padding:12px 14px;border-radius:16px;font-size:14px;line-height:1.8}
.rg .rg-explain{background:rgba(52,211,153,.08);border:1px solid rgba(52,211,153,.25)}
.rg .rg-explain b{color:#6ee7b7}
.rg .rg-example{background:rgba(255,255,255,.04);border:1px dashed rgba(255,255,255,.2)}
.rg .rg-example span{direction:ltr;unicode-bidi:isolate}
.rg .rg-note{background:rgba(96,165,250,.08);border:1px solid rgba(96,165,250,.25)}
.rg .rg-need{background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.3);display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.rg .rg-field{display:flex;flex-direction:column;gap:6px}
.rg .rg-field-l{font-weight:700;font-size:14.5px}.rg .rg-field-h{font-size:12.5px;opacity:.65}
.rg input[type=text],.rg input[type=number],.rg input[type=date],.rg input:not([type]),.rg textarea,.rg select{width:100%;min-height:44px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:15px}
.rg textarea{min-height:84px;resize:vertical;line-height:1.6}
.rg input:focus,.rg textarea:focus,.rg select:focus{outline:2px solid #34d399;outline-offset:1px}
.rg .rg-seg{display:flex;gap:4px;padding:4px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04)}
.rg .rg-seg button{flex:1;min-height:40px;border-radius:999px;font-weight:700;font-size:14px;color:inherit;opacity:.75}
.rg .rg-seg button.on{opacity:1;background:linear-gradient(135deg,#34d399,#a3e635);color:#06110C}
html.pd-light .rg .rg-seg{background:#fff;border-color:rgba(11,42,28,.14)}
.rg .rg-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rg .rg-unsure button{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:#6ee7b7;padding:2px 0}
.rg .rg-unsure.on button svg{transform:rotate(180deg)}
.rg .rg-unsure-b{margin-top:6px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04);font-size:13.5px;line-height:1.8}
.rg .rg-unsure-b ul,.rg .rg-unsure-b ol{margin:4px 0;padding-inline-start:18px}
.rg .rg-fb{display:flex;flex-direction:column;gap:6px}
.rg .rg-fb-i{display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border-radius:14px;font-size:14px;line-height:1.7}
.rg .rg-fb-i svg{flex:none;margin-top:3px}
.rg .rg-fb-i.ok{background:rgba(52,211,153,.1);color:#a7f3d0}.rg .rg-fb-i.tip{background:rgba(96,165,250,.1);color:#bfdbfe}
.rg .rg-fb-i.warn{background:rgba(251,191,36,.1);color:#fde68a}.rg .rg-fb-i.bad{background:rgba(248,113,113,.12);color:#fecaca}
.rg .rg-fb-i .rg-mini{margin-inline-start:auto}
.rg .rg-go,.rg .rg-ghost{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 18px;border-radius:999px;font-weight:700;font-size:14.5px}
.rg .rg-go{background:linear-gradient(135deg,#34d399,#a3e635);color:#06110C}
.rg .rg-ghost{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:inherit}
.rg .rg-go:disabled,.rg .rg-ghost:disabled{opacity:.5}
.rg .rg-mini{display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:12.5px;color:inherit;text-decoration:none;background:transparent}
.rg .rg-mini.bad{border-color:#f87171;color:#fca5a5}
.rg .rg-btns{display:flex;flex-wrap:wrap;gap:8px}
.rg .rg-nav{display:flex;justify-content:space-between;gap:8px;margin-top:6px;flex-wrap:wrap}.rg .rg-nav .rg-go{margin-inline-start:auto}
.rg .rg-later{text-align:center}
.rg .rg-dim{font-size:12.5px;opacity:.65;line-height:1.7}
.rg .rg-q{display:flex;flex-direction:column;gap:6px}.rg .rg-q-h{font-weight:700;font-size:15px}
.rg .rg-opts{display:flex;flex-direction:column;gap:6px}.rg .rg-opts.row{flex-direction:row;flex-wrap:wrap}
.rg .rg-opts button{text-align:start;padding:10px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.03);color:inherit;font-size:14px;line-height:1.6}
.rg .rg-opts button small{display:block;font-size:12.5px;opacity:.65}
.rg .rg-opts button.on{border-color:#34d399;background:rgba(52,211,153,.14)}
.rg .rg-opts.row button{padding:6px 12px;min-height:36px}
.rg .rg-helpbox{display:flex;flex-direction:column;gap:12px;padding:12px;border-radius:18px;border:1px dashed rgba(52,211,153,.5)}
html.pd-light .rg .rg-helpbox{border-color:#34d399;background:#F8FFFB}
.rg .rg-result{padding:14px;border-radius:18px;border:1.5px solid #34d399;background:rgba(52,211,153,.08);display:flex;flex-direction:column;gap:8px}
.rg .rg-result-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:15px}
.rg .rg-result ul{margin:0;padding-inline-start:18px;font-size:14px;line-height:1.8}
.rg .rg-sub{font-weight:700;font-size:14px;margin-top:4px}
.rg .rg-types{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rg .rg-type{text-align:start;display:flex;flex-direction:column;gap:2px;padding:12px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.03);color:inherit}
.rg .rg-type b{font-size:14.5px}.rg .rg-type small{font-size:11.5px;opacity:.6}.rg .rg-type span{font-size:12.5px;opacity:.8;line-height:1.6;margin-top:4px}
.rg .rg-type.on{border-color:#34d399;background:rgba(52,211,153,.12)}
@media (max-width:520px){.rg .rg-types:not(.mini){grid-template-columns:1fr}}
.rg .rg-types.mini .rg-type{padding:10px}.rg .rg-types.mini .rg-type b{font-size:13.5px;line-height:1.4}
.rg .rg-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rg .rg-facts div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);display:flex;flex-direction:column;gap:2px}
.rg .rg-facts span{font-size:12px;opacity:.65}.rg .rg-facts b{font-size:14px}.rg .rg-facts b.w{font-weight:500;font-size:13px;line-height:1.6}
.rg .rg-facts div:last-child{grid-column:1/-1}
.rg .rg-preview{padding:12px 14px;border-radius:16px;border:1px dashed #34d399}
.rg .rg-preview p{margin:2px 0 8px;font-size:15px;line-height:1.6}
.rg .rg-h2{font-size:18px;font-weight:700;margin-top:10px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)}.rg .rg-h2.first{margin-top:0;padding-top:0;border-top:0}
.rg .rg-h3{font-size:15px;font-weight:700;margin-top:4px}
.rg .rg-list{display:flex;flex-direction:column;gap:6px}
.rg .rg-list-i{display:flex;gap:6px}.rg .rg-list-i button{flex:none;width:44px;border-radius:12px;border:1px solid rgba(255,255,255,.14);display:grid;place-items:center;color:inherit}
.rg .rg-list-i.add input{border-style:dashed}
.rg .rg-plan{display:flex;flex-direction:column;gap:6px}
.rg .rg-plan-r{display:grid;grid-template-columns:1fr auto;gap:2px 8px;font-size:13.5px}
.rg .rg-plan-r b{font-weight:600;font-size:12.5px;opacity:.85}
.rg .rg-plan-r i{grid-column:1/-1;height:6px;border-radius:3px;background:linear-gradient(90deg,#34d399,#a3e635);opacity:.8}
.rg .rg-copy{border-radius:16px;border:1px solid rgba(255,255,255,.12);overflow:hidden}
.rg .rg-copy-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;background:rgba(255,255,255,.04);font-size:13px}
.rg .rg-copy-top .rg-mini:last-child{margin-inline-start:auto}
.rg .rg-copy pre,.rg .rg-pre{margin:0;padding:12px;white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.6;font-family:ui-monospace,Menlo,Consolas,monospace;text-align:left;max-height:320px;overflow:auto}
.rg .rg-concept{padding:12px;border-radius:16px;border:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;gap:8px}
.rg .rg-concept.off{opacity:.55}
.rg .rg-concept-h{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.rg .rg-concept-h label{display:flex;align-items:center;gap:6px}
.rg .rg-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.2)}
.rg .rg-chips input{flex:1;min-width:140px;min-height:32px!important;border:0!important;background:transparent!important;padding:4px!important}
.rg .rg-chip{display:inline-flex;align-items:center;gap:4px;padding:4px 6px 4px 10px;border-radius:999px;background:rgba(52,211,153,.16);font-size:13px}
.rg .rg-chips.mesh .rg-chip{background:rgba(96,165,250,.18)}.rg .rg-chips.mesh .rg-chip::after{content:'MeSH';font-size:10px;opacity:.7;margin-inline-start:4px}
.rg .rg-chip button{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;color:inherit}
.rg .rg-sug{display:flex;flex-wrap:wrap;gap:6px}
.rg .rg-sug-c{padding:4px 10px;border-radius:999px;border:1px dashed rgba(52,211,153,.6);font-size:12.5px;color:#a7f3d0}
.rg .rg-sug-c.mesh{border-color:rgba(96,165,250,.7);color:#bfdbfe}
.rg .rg-checks{display:flex;flex-wrap:wrap;gap:10px 16px;font-size:14px;align-items:center}
.rg .rg-checks label,.rg .rg-checks span{display:flex;align-items:center;gap:6px}
.rg .rg-checks select{width:auto;min-height:38px}
.rg .rg-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
.rg .rg-tabs button{flex:none;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.14);font-size:13px;color:inherit}
.rg .rg-tabs button.on{background:#34d399;color:#06110C;border-color:#34d399;font-weight:700}
.rg .rg-dbn,.rg .rg-nums{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rg .rg-dbn label,.rg .rg-num{display:flex;flex-direction:column;gap:4px;font-size:13px}
.rg .rg-calc{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);font-size:14px}
.rg .rg-calc b{font-size:16px;margin-inline-start:4px}.rg .rg-calc.big{background:rgba(52,211,153,.12);font-size:15px}.rg .rg-calc.big b{font-size:20px}
.rg .rg-reason{display:grid;grid-template-columns:1fr 90px;gap:6px}
.rg .rg-svg{background:#fff;border-radius:14px;overflow:auto;padding:6px}
.rg .rg-svg svg{display:block;width:100%;height:auto;min-width:560px}
.rg .rg-cols{display:flex;flex-wrap:wrap;gap:6px}
.rg .rg-cols span{font-size:12.5px;padding:4px 10px;border-radius:10px;background:rgba(255,255,255,.06)}
.rg .rg-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rg .rg-tool{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);display:flex;flex-direction:column;gap:2px}
.rg .rg-tool span{font-weight:700;color:#6ee7b7}.rg .rg-tool small{font-size:11.5px;opacity:.65;line-height:1.5}
.rg .rg-add{display:grid;grid-template-columns:1fr 1fr 48px;gap:6px}
.rg .rg-add .rg-go{padding:0}
.rg .rg-study{border-radius:16px;border:1px solid rgba(255,255,255,.12);overflow:hidden}
.rg .rg-study-h{display:flex}
.rg .rg-study-t{flex:1;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;text-align:start;color:inherit}
.rg .rg-study-t small{font-size:12px;opacity:.65}
.rg .rg-x{width:44px;color:inherit;opacity:.6}
.rg .rg-j{margin-inline-start:auto;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.08)}
.rg .rg-j.g{background:#166534;color:#dcfce7}.rg .rg-j.y{background:#a16207;color:#fef9c3}.rg .rg-j.r{background:#991b1b;color:#fee2e2}
.rg .rg-items{padding:4px 12px 12px;display:flex;flex-direction:column;gap:12px}
.rg .rg-item-en{font-size:13.5px;font-weight:600;text-align:left}
.rg .rg-table{overflow-x:auto}
.rg .rg-table table{width:100%;border-collapse:collapse;font-size:13px}
.rg .rg-table th,.rg .rg-table td{padding:8px;border-bottom:1px solid rgba(255,255,255,.1);text-align:left}
.rg .rg-steps{display:flex;flex-direction:column;gap:6px}
.rg .rg-steps label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);font-size:14px;line-height:1.7}
.rg .rg-steps label.on{background:rgba(52,211,153,.12)}
.rg .rg-steps input,.rg .rg-ol-h input{width:20px;height:20px;flex:none;margin-top:3px;accent-color:#34d399}
.rg .rg-ol-b .rg-mistakes,.rg .rg-mistakes{margin:0;padding-inline-start:18px;font-size:14px;line-height:1.8;color:#fde68a}
.rg .rg-db{display:flex;flex-direction:column;gap:6px;padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}
.rg .rg-db-h{display:flex;flex-direction:column;gap:2px}
.rg .rg-db-h small{font-size:12.5px;opacity:.7}
.rg .rg-roles{display:grid;gap:8px}
.rg .rg-roles div{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04)}
.rg .rg-roles span{font-size:13px;opacity:.75}
.rg .rg-plan-ol{margin:0;padding-inline-start:20px;line-height:1.9;font-size:14.5px}
.rg .rg-plan-ol li{margin-bottom:6px}
.rg .rg-starters{margin:0;padding-inline-start:18px;font-size:13.5px;line-height:1.8;color:#bae6fd;text-align:left}
.rg .rg-ol-b{padding:4px 14px 14px;display:flex;flex-direction:column;gap:6px}
.rg .rg-ol-b ul{margin:0;padding-inline-start:18px;line-height:1.8;font-size:14px}
.rg .rg-ol-h small{margin-inline-start:auto;margin-inline-end:8px;font-size:12px;opacity:.65}
.rg .rg-outline{display:flex;flex-direction:column;gap:6px}
.rg .rg-ol{border-radius:14px;border:1px solid rgba(255,255,255,.1)}
.rg .rg-ol.done{border-color:rgba(52,211,153,.5)}
.rg .rg-ol-h{display:flex;align-items:center;gap:8px;padding:0 12px}
.rg .rg-ol-h button{flex:1;display:flex;justify-content:space-between;align-items:center;min-height:44px;color:inherit}
.rg .rg-defq{padding:14px;border-radius:16px;background:rgba(96,165,250,.08);border:1px solid rgba(96,165,250,.3);display:flex;flex-direction:column;gap:8px;font-size:15px;line-height:1.7}
.rg .rg-defq p{margin:0;font-size:14px}
.rg .rg-file{position:relative;cursor:pointer}.rg .rg-file input{position:absolute;inset:0;opacity:0;cursor:pointer}
.rg .rg-foot{display:flex;justify-content:center}
.rg .rg-confirm{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px}
.rg .rg-spin{animation:rgspin 1s linear infinite}@keyframes rgspin{to{transform:rotate(360deg)}}
.rg .rg-wrap{padding-bottom:110px}
.rg .rg-bar{position:fixed;left:0;right:0;bottom:0;z-index:58;display:flex;align-items:center;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(7,18,12,.96);border-top:1px solid rgba(255,255,255,.1);backdrop-filter:blur(12px)}
.rg .rg-bar-b{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.18);color:inherit}
.rg .rg-bar-b:disabled{opacity:.3}
.rg .rg-bar-q{flex:none;display:flex;align-items:center;gap:4px;height:46px;padding:0 12px;border-radius:999px;border:1px solid rgba(52,211,153,.5);color:#6ee7b7;font-size:14px;font-weight:700}
.rg .rg-bar-p{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;min-width:30px}
.rg .rg-bar-p i{display:block;height:100%;background:linear-gradient(90deg,#34d399,#a3e635)}
.rg .rg-bar-n{flex:none;display:flex;align-items:center;gap:6px;height:46px;padding:0 16px;border-radius:999px;background:linear-gradient(135deg,#34d399,#a3e635);color:#06110C;font-weight:800;font-size:14.5px;max-width:52vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rg .rg-bar-n.done{background:rgba(255,255,255,.08);color:inherit;font-weight:600}
@media (min-width:900px){.rg .rg-bar{left:50%;right:auto;transform:translateX(-50%);bottom:16px;width:min(860px,calc(100% - 32px));border-radius:999px;border:1px solid rgba(255,255,255,.12)}}
.rg .rg-helper{position:fixed;inset-inline-start:12px;bottom:calc(80px + env(safe-area-inset-bottom));z-index:61;width:min(400px,calc(100vw - 24px));max-height:62vh;overflow:auto;padding:14px;border-radius:20px;background:#0c1a13;border:1px solid rgba(52,211,153,.35);display:flex;flex-direction:column;gap:8px;box-shadow:0 20px 50px -20px rgba(0,0,0,.8)}
@media (min-width:900px){.rg .rg-helper{bottom:96px;inset-inline-start:calc(50% - 430px)}}
.rg .rg-status{display:flex;align-items:center;gap:6px;font-size:13px;padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.04)}
.rg .rg-status.ok{background:rgba(52,211,153,.1);color:#a7f3d0}.rg .rg-status.warn{background:rgba(251,191,36,.1);color:#fde68a}
.rg .rg-big{font-size:15px}.rg .rg-big b{font-size:30px;font-weight:800;margin-inline-end:6px}
.rg .rg-go.dis{opacity:.4;pointer-events:none}
.rg a.rg-go{text-decoration:none}
.rg .rg-chip i{font-style:normal;font-size:10.5px;opacity:.65;margin-inline-start:2px;padding:1px 5px;border-radius:6px;background:rgba(0,0,0,.18)}
.rg .rg-more{align-self:flex-start;font-size:12.5px;color:#6ee7b7;padding:2px 4px}
.rg .rg-fold{border-radius:16px;border:1px solid rgba(255,255,255,.12)}
.rg .rg-fold>button{width:100%;display:flex;align-items:center;gap:8px;padding:12px 14px;color:inherit;text-align:start}
.rg .rg-fold>button small{flex:1;font-size:12px;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rg .rg-fold.on>button svg{transform:rotate(180deg)}
.rg .rg-fold-b{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px}
html.pd-light .rg .rg-bar{background:rgba(255,255,255,.97);border-color:rgba(11,42,28,.12)}
html.pd-light .rg .rg-bar-b{border-color:rgba(11,42,28,.18)}
html.pd-light .rg .rg-bar-q{color:#047857;border-color:#34d399}
html.pd-light .rg .rg-bar-p{background:rgba(11,42,28,.1)}
html.pd-light .rg .rg-bar-n.done{background:rgba(11,42,28,.06)}
html.pd-light .rg .rg-status{background:#F8FAFC}html.pd-light .rg .rg-status.ok{background:#ECFDF5;color:#065f46}html.pd-light .rg .rg-status.warn{background:#FFFBEB;color:#92400e}
html.pd-light .rg .rg-chip i{background:rgba(11,42,28,.08)}
html.pd-light .rg .rg-more{color:#047857}
html.pd-light .rg .rg-fold{border-color:rgba(11,42,28,.14);background:#fff}
.rg .rg-helper-h{display:flex;justify-content:space-between;align-items:center}
.rg .rg-helper-h button{color:inherit}
.rg .rg-helper-f{display:flex;gap:6px}.rg .rg-helper-f button{flex:none;width:44px;border-radius:12px;background:#34d399;color:#06110C;display:grid;place-items:center}
.rg .rg-faq button{width:100%;text-align:start;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05);color:inherit;font-size:13.5px;font-weight:600}
.rg .rg-faq p{margin:6px 4px 4px;font-size:13.5px;line-height:1.8}
html.pd-light .rg .rg-card,html.pd-light .rg .rg-dots button,html.pd-light .rg .rg-opts button,html.pd-light .rg .rg-type,html.pd-light .rg .rg-facts div,html.pd-light .rg .rg-calc,html.pd-light .rg .rg-tool,html.pd-light .rg .rg-steps label,html.pd-light .rg .rg-unsure-b,html.pd-light .rg .rg-cols span,html.pd-light .rg .rg-copy-top,html.pd-light .rg .rg-faq button{background:#fff;border-color:rgba(11,42,28,.12)}
html.pd-light .rg .rg-card{box-shadow:0 14px 34px -24px rgba(16,90,60,.4)}
html.pd-light .rg input,html.pd-light .rg textarea,html.pd-light .rg select,html.pd-light .rg .rg-chips{background:#fff;border-color:rgba(11,42,28,.18);color:#0B2A1C}
html.pd-light .rg .rg-chips input{background:transparent!important}
html.pd-light .rg .rg-explain{background:#ECFDF5;border-color:#a7f3d0}html.pd-light .rg .rg-explain b{color:#047857}
html.pd-light .rg .rg-example{background:#F8FAFC;border-color:rgba(11,42,28,.2)}
html.pd-light .rg .rg-note{background:#EFF6FF;border-color:#bfdbfe}html.pd-light .rg .rg-need{background:#FFFBEB;border-color:#fde68a}
html.pd-light .rg .rg-fb-i.ok{background:#ECFDF5;color:#065f46}html.pd-light .rg .rg-fb-i.tip{background:#EFF6FF;color:#1e3a8a}
html.pd-light .rg .rg-fb-i.warn{background:#FFFBEB;color:#92400e}html.pd-light .rg .rg-fb-i.bad{background:#FEF2F2;color:#991b1b}
html.pd-light .rg .rg-unsure button,html.pd-light .rg .rg-tool span{color:#047857}
html.pd-light .rg .rg-ghost,html.pd-light .rg .rg-mini,html.pd-light .rg .rg-tabs button,html.pd-light .rg .rg-list-i button,html.pd-light .rg .rg-concept,html.pd-light .rg .rg-study,html.pd-light .rg .rg-ol,html.pd-light .rg .rg-copy{border-color:rgba(11,42,28,.16)}
html.pd-light .rg .rg-tabs button.on{color:#06110C}
html.pd-light .rg .rg-chip{background:#D1FAE5}html.pd-light .rg .rg-chips.mesh .rg-chip{background:#DBEAFE}
html.pd-light .rg .rg-sug-c{color:#047857}html.pd-light .rg .rg-sug-c.mesh{color:#1d4ed8}
html.pd-light .rg .rg-ol-b .rg-mistakes{color:#92400e}html.pd-light .rg .rg-starters{color:#0369a1}html.pd-light .rg .rg-roles div{background:rgba(11,42,28,.04)}html.pd-light .rg .rg-db{border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-opts button.on,html.pd-light .rg .rg-type.on,html.pd-light .rg .rg-steps label.on,html.pd-light .rg .rg-dots button.cur{background:#ECFDF5;border-color:#34d399}
html.pd-light .rg .rg-result{background:#ECFDF5}html.pd-light .rg .rg-defq{background:#EFF6FF;border-color:#bfdbfe}
html.pd-light .rg .rg-calc.big{background:#ECFDF5}
html.pd-light .rg .rg-table th,html.pd-light .rg .rg-table td{border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-h2{border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-helper{background:#fff;border-color:#a7f3d0;color:#0B2A1C}
`;
