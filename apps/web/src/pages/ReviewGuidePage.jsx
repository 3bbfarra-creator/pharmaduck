import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Helmet } from 'react-helmet';
import { GraduationCap, ArrowLeft, ArrowRight, RotateCcw, CircleHelp, X, Send, Users, FileText, Download, MoreHorizontal } from 'lucide-react';
import { ThemeToggle } from './HomePage.jsx';
import { REVIEW_TYPES, FRAMEWORKS, methodOf } from '@/lib/reviewGuide/types.js';
import { prismaMath } from '@/lib/reviewGuide/checks.js';
import { SYNTHESIS, sections, FAQ, askHelper } from '@/lib/reviewGuide/writing.js';
import { TOOLS } from '@/lib/reviewGuide/appraisal.js';
import { StepProject, StepQuestion, StepCriteria } from './reviewGuide/stepsA.jsx';
import { StepSearch, StepScreen } from './reviewGuide/stepsB.jsx';
import { StepAppraise, StepSynth, StepWrite, projectFile } from './reviewGuide/stepsC.jsx';
import { MapView, GroupView, FileView, STAGES, joinedRows } from './reviewGuide/home.jsx';
import { downloadText } from '@/lib/reviewGuide/prisma.js';
import { PartCtx } from './reviewGuide/ui.jsx';
import { useGroupSync, LOCAL } from '@/lib/reviewGuide/group.js';
import { useAccount } from '@/lib/account';

/* «مساعد مشروع التخرج» (2026-12-03, owner's request): graduation projects here are reviews (systematic, scoping and
   the like), so this walks a student through one, step by step, even one who does not know where to start. Each step:
   what it means in plain words, an example, the fields, «مش متأكد؟» help, and checks that read what was typed and answer
   back (src/lib/reviewGuide/*). The search step also asks PubMed live (counts, MeSH, spelling). No AI service, no
   server: the work is saved on the device (localStorage pd_rg_v1), with a backup file to move it. Test site only for now.
   2026-12-04 (owner: «ما يخلي الطالب يعوم بالخطوات ولا كتر الكلام»): one navigation layer. The map shows the 8 steps as 5
   stages (STAGES in home.jsx); inside a step there is only a top bar (back to the map, the step's name, «؟») and one thin
   bar for that step's questions; the bottom tab bar is gone. «ملف المشروع» is its own view (FileView); the group, the
   file, the download and «ابدأ مشروع جديد» sit in the map's «⋯» menu. The site footer is hidden on every view. */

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
  { id: 'synth', t: 'التحليل', C: StepSynth, done: (s) => { const S = SYNTHESIS[methodOf(s).synth] || SYNTHESIS[REVIEW_TYPES[s.type || 'sr'].synth]; return S.steps.every((_, i) => (s.synthDone || {})[i]); } },
  { id: 'write', t: 'الكتابة والمناقشة', C: StepWrite, done: (s) => sections(s, prismaMath(s.prisma || {})).every((x) => (s.writeDone || {})[x.h]) }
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
  const [titles, setTitles] = useState([]);
  const top = useRef(null);
  const acct = useAccount();
  const sync = useGroupSync(st, setSt, !!acct);
  // a link from the group: /grad-project?join=CODE opens the group tab with the code filled in
  const [joinCode] = useState(() => { try { return (new URLSearchParams(window.location.search).get('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); } catch (e) { return ''; } });
  useEffect(() => { if (joinCode && !sync.linked) setSt((o) => ({ ...o, view: 'group' })); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // saved a moment after each change
  useEffect(() => {
    const t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* storage full or blocked */ } }, 300);
    return () => clearTimeout(t);
  }, [st]);
  const set = (patch, replace) => setSt((o) => (replace ? { ...EMPTY, ...patch } : { ...o, ...patch }));
  const T = REVIEW_TYPES[st.type || 'sr'];
  const i = Math.min(Math.max(0, st.step || 0), STEPS.length - 1);
  const S = STEPS[i];
  const view = ['step', 'group', 'file'].includes(st.view) ? st.view : 'map';
  const [menu, setMenu] = useState(false);
  const part = Math.max(0, st.part || 0);
  const up = () => requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const open = (k, p = 0) => { set({ step: Math.min(Math.max(0, k), STEPS.length - 1), part: p, view: 'step' }); setAsk(false); up(); };
  const show = (v) => { set({ view: v }); setAsk(false); up(); };
  const needType = i >= 1 && !st.type;
  // nothing written yet: the map shows only the start, not an empty project card
  const fresh = !String(st.title || '').trim() && !st.type && !st.deadline && !(st.team > 1) && !(st.members || []).length && !(sync && sync.group);
  // everyone who opened the invite link goes on the group board by name (no group size to pick)
  const joinedKey = JSON.stringify((sync.group && sync.group.members) || []);
  useEffect(() => {
    const rows = joinedRows(st, sync.group && sync.group.members);
    if (rows) set({ members: rows });
  }, [joinedKey, (st.members || []).length]); // eslint-disable-line react-hooks/exhaustive-deps
  // the tool is a screen of its own: no site footer under it
  useEffect(() => { document.body.classList.add('rg-noft'); return () => document.body.classList.remove('rg-noft'); }, []);
  const stage = STAGES.findIndex((g) => g.steps.includes(S.id));
  const doneCount = STEPS.filter((x) => x.done(st)).length;
  const n = Math.max(1, titles.length);
  const last = part >= n - 1;
  const nextPart = () => {
    if (!last) { set({ part: part + 1 }); up(); return; }
    // the last question of a step: back to the map, where the next step waits
    set({ view: 'map', part: 0, justDone: S.id }); up();
  };
  const prevPart = () => { if (part > 0) { set({ part: part - 1 }); up(); } else if (i > 0) { open(i - 1, 99); } };
  const ctx = useMemo(() => ({ at: part, report: (t) => setTitles(t) }), [part]);
  useEffect(() => { if (titles.length && part > titles.length - 1) set({ part: titles.length - 1 }); }, [titles.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="pd pd-home2 rg" dir="rtl" ref={top}>
      <Helmet><title>مساعد مشروع التخرج | PharmaDuck</title></Helmet>
      <style>{CSS}</style>
      {view === 'map' && (
        <div className="pd-wrap rg-hero">
          <div className="pd-home-top rg-top">
            {!fresh && <button type="button" className="rg-ic" aria-label="المزيد" aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={20} aria-hidden="true" /></button>}
            <button type="button" className="rg-ic" aria-label="عندك سؤال؟" aria-expanded={ask} onClick={() => setAsk(!ask)}><CircleHelp size={20} aria-hidden="true" /></button>
            <ThemeToggle />
          </div>
          {menu && (
            <div className="rg-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => { setMenu(false); show('file'); }}><FileText size={17} aria-hidden="true" /> ملف المشروع</button>
              <button type="button" role="menuitem" onClick={() => { setMenu(false); show('group'); }}><Users size={17} aria-hidden="true" /> المجموعة</button>
              <button type="button" role="menuitem" onClick={() => { setMenu(false); downloadText(projectFile(st), 'my-review-project.md'); }}><Download size={17} aria-hidden="true" /> نزّل ملف للمشرف</button>
              {!reset
                ? <button type="button" role="menuitem" className="bad" onClick={() => setReset(true)}><RotateCcw size={17} aria-hidden="true" /> ابدأ مشروع جديد</button>
                : <span className="rg-confirm">{sync.group ? 'رح يمسح المشروع عند كل المجموعة! متأكد؟' : 'رح يمسح كل شغلك على هاد الجهاز. متأكد؟'} <button type="button" className="rg-mini bad" onClick={() => { set(EMPTY, true); setReset(false); setMenu(false); }}>آه امسح</button><button type="button" className="rg-mini" onClick={() => setReset(false)}>لأ</button></span>}
            </div>
          )}
          <h1 className="pd-h1 home rg-title"><GraduationCap size={30} aria-hidden="true" /> مساعد مشروع التخرج</h1>
          {fresh && <p className="pd-lead">من العنوان لحد المناقشة، سؤال بسؤال — للمراجعات المنهجية والاستكشافية وكل أنواعها.</p>}
        </div>
      )}

      <div className="rg-wrap">
        {view === 'map' && (
          <>
            {st.justDone && <div className="rg-toast" role="status"><b>✓</b> خلصت «{(STEPS.find((x) => x.id === st.justDone) || {}).t}» <button type="button" aria-label="سكّر" onClick={() => set({ justDone: null })}><X size={15} aria-hidden="true" /></button></div>}
            <MapView st={st} set={set} steps={STEPS} open={open} openGroup={() => show('group')} openFile={() => show('file')} sync={sync} fresh={fresh} />
          </>
        )}

        {(view === 'group' || view === 'file') && (
          <div className="rg-tb">
            <button type="button" className="rg-tb-b" onClick={() => show('map')}><ArrowRight size={18} aria-hidden="true" /> الخريطة</button>
            <b>{view === 'group' ? 'المجموعة' : 'ملف المشروع'}</b>
            <button type="button" className="rg-ic" aria-label="عندك سؤال؟" aria-expanded={ask} onClick={() => setAsk(!ask)}><CircleHelp size={20} aria-hidden="true" /></button>
          </div>
        )}
        {view === 'file' && <FileView st={st} steps={STEPS} open={open} />}
        {view === 'group' && <GroupView st={st} set={set} steps={STEPS} open={open} sync={sync} acct={acct} joinCode={sync.linked ? '' : joinCode}
          replace={(data) => setSt((o) => { const keep = {}; LOCAL.forEach((k) => { keep[k] = o[k]; }); return { ...EMPTY, ...data, ...keep, view: 'group' }; })} />}

        {view === 'step' && (
          <div className="rg-stepv">
            <div className="rg-tb">
              <button type="button" className="rg-tb-b" onClick={() => show('map')}><ArrowRight size={18} aria-hidden="true" /> الخريطة</button>
              <b><small>{stage + 1}/{STAGES.length} · {STAGES[stage].t}</small>{S.t}</b>
              <button type="button" className="rg-ic" aria-label="عندك سؤال؟" aria-expanded={ask} onClick={() => setAsk(!ask)}><CircleHelp size={20} aria-hidden="true" /></button>
            </div>
            {!needType && n > 1 && (
              <div className="rg-pb" role="progressbar" aria-valuemin={1} aria-valuemax={n} aria-valuenow={Math.min(part, n - 1) + 1} aria-label={`سؤال ${Math.min(part, n - 1) + 1} من ${n}`}>
                <i style={{ width: `${((Math.min(part, n - 1) + 1) / n) * 100}%` }} /><span>{Math.min(part, n - 1) + 1} من {n}</span>
              </div>
            )}
            {S.opt && S.opt(T) && <div className="rg-dim">هالخطوة اختيارية لنوع مراجعتكم.</div>}
            {needType
              ? <div className="rg-need">لسا ما اخترت نوع المراجعة — كل الخطوات الجاية بتعتمد عليه. <button type="button" className="rg-go" onClick={() => open(0, 1)}>اختار النوع</button></div>
              : <PartCtx.Provider value={ctx}><S.C key={S.id} st={st} set={set} go={open} /></PartCtx.Provider>}
            <div className="rg-acts">
              {part > 0 && <button type="button" className="rg-act-b" onClick={prevPart} aria-label="السؤال السابق"><ArrowRight size={19} aria-hidden="true" /></button>}
              {!needType && <button type="button" className="rg-act-n" onClick={nextPart}>{last ? 'خلصت هالخطوة' : 'تمام، الجاي'} <ArrowLeft size={18} aria-hidden="true" /></button>}
            </div>
          </div>
        )}
      </div>

      {/* «عندك سؤال؟» floats over the page (portal to <body>, so the page's layout does not clip it) */}
      {ask && createPortal(<div className="pd rg rg-portal" dir="rtl"><Helper step={view === 'step' ? S.id : 'project'} onClose={() => setAsk(false)} /></div>, document.body)}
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
.rg .rg-confirm{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px}
.rg .rg-spin{animation:rgspin 1s linear infinite}@keyframes rgspin{to{transform:rotate(360deg)}}
.rg .rg-bar{position:fixed;left:0;right:0;bottom:0;z-index:58;display:flex;align-items:center;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(7,18,12,.96);border-top:1px solid rgba(255,255,255,.1);backdrop-filter:blur(12px)}
.rg .rg-bar-b{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.18);color:inherit}
.rg .rg-bar-b:disabled{opacity:.3}
.rg .rg-bar-q{flex:none;display:flex;align-items:center;gap:4px;height:46px;padding:0 12px;border-radius:999px;border:1px solid rgba(52,211,153,.5);color:#6ee7b7;font-size:14px;font-weight:700}
.rg .rg-bar-p{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;min-width:30px}
.rg .rg-bar-p i{display:block;height:100%;background:linear-gradient(90deg,#34d399,#a3e635)}
.rg .rg-bar-n{flex:none;display:flex;align-items:center;gap:6px;height:46px;padding:0 16px;border-radius:999px;background:linear-gradient(135deg,#34d399,#a3e635);color:#06110C;font-weight:800;font-size:14.5px;max-width:52vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rg .rg-bar-n.done{background:rgba(255,255,255,.08);color:inherit;font-weight:600}
@media (min-width:900px){.rg .rg-bar{left:50%;right:auto;transform:translateX(-50%);bottom:16px;width:min(860px,calc(100% - 32px));border-radius:999px;border:1px solid rgba(255,255,255,.12)}}
.rg .rg-helper{position:fixed;inset-inline-start:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:61;width:min(400px,calc(100vw - 24px));max-height:62vh;overflow:auto;padding:14px;border-radius:20px;background:#0c1a13;border:1px solid rgba(52,211,153,.35);display:flex;flex-direction:column;gap:8px;box-shadow:0 20px 50px -20px rgba(0,0,0,.8)}
@media (min-width:900px){.rg .rg-helper{bottom:24px;inset-inline-start:calc(50% - 300px)}}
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
html.pd-light .rg .rg-card,html.pd-light .rg .rg-opts button,html.pd-light .rg .rg-type,html.pd-light .rg .rg-facts div,html.pd-light .rg .rg-calc,html.pd-light .rg .rg-tool,html.pd-light .rg .rg-steps label,html.pd-light .rg .rg-unsure-b,html.pd-light .rg .rg-cols span,html.pd-light .rg .rg-copy-top,html.pd-light .rg .rg-faq button{background:#fff;border-color:rgba(11,42,28,.12)}
html.pd-light .rg .rg-card{box-shadow:0 14px 34px -24px rgba(16,90,60,.4)}
html.pd-light .rg input,html.pd-light .rg textarea,html.pd-light .rg select,html.pd-light .rg .rg-chips{background:#fff;border-color:rgba(11,42,28,.18);color:#0B2A1C}
html.pd-light .rg .rg-chips input{background:transparent!important}
html.pd-light .rg .rg-explain{background:#ECFDF5;border-color:#a7f3d0}html.pd-light .rg .rg-explain b{color:#047857}
html.pd-light .rg .rg-example{background:#F8FAFC;border-color:rgba(11,42,28,.2)}
html.pd-light .rg .rg-note{background:#EFF6FF;border-color:#bfdbfe}html.pd-light .rg .rg-need{background:#FFFBEB;border-color:#fde68a}
html.pd-light .rg .rg-fb-i.ok{background:#ECFDF5;color:#065f46}html.pd-light .rg .rg-fb-i.tip{background:#EFF6FF;color:#1e3a8a}
html.pd-light .rg .rg-fb-i.warn{background:#FFFBEB;color:#92400e}html.pd-light .rg .rg-fb-i.bad{background:#FEF2F2;color:#991b1b}
html.pd-light .rg .rg-unsure button,html.pd-light .rg .rg-tool span{color:#047857}
html.pd-light .rg .rg-ghost,html.pd-light .rg .rg-mini,html.pd-light .rg .rg-list-i button,html.pd-light .rg .rg-concept,html.pd-light .rg .rg-study,html.pd-light .rg .rg-ol,html.pd-light .rg .rg-copy{border-color:rgba(11,42,28,.16)}
html.pd-light .rg .rg-chip{background:#D1FAE5}html.pd-light .rg .rg-chips.mesh .rg-chip{background:#DBEAFE}
html.pd-light .rg .rg-sug-c{color:#047857}html.pd-light .rg .rg-sug-c.mesh{color:#1d4ed8}
html.pd-light .rg .rg-ol-b .rg-mistakes{color:#92400e}html.pd-light .rg .rg-starters{color:#0369a1}html.pd-light .rg .rg-roles div{background:rgba(11,42,28,.04)}html.pd-light .rg .rg-db{border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-opts button.on,html.pd-light .rg .rg-type.on,html.pd-light .rg .rg-steps label.on{background:#ECFDF5;border-color:#34d399}
html.pd-light .rg .rg-result{background:#ECFDF5}html.pd-light .rg .rg-defq{background:#EFF6FF;border-color:#bfdbfe}
html.pd-light .rg .rg-calc.big{background:#ECFDF5}
html.pd-light .rg .rg-table th,html.pd-light .rg .rg-table td{border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-h2{border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-helper{background:#fff;border-color:#a7f3d0;color:#0B2A1C}

.rg .rg-hero{padding-bottom:0}
.rg .rg-wrap{max-width:640px;padding:8px 16px 48px}
.rg .rg-toast{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:14px;background:rgba(52,211,153,.14);border:1px solid rgba(52,211,153,.45);font-size:14.5px}
.rg .rg-toast b{color:#34d399}.rg .rg-toast button{margin-inline-start:auto;color:inherit;opacity:.7;display:grid;place-items:center;width:32px;height:32px}
.rg .rg-map,.rg .rg-group{display:flex;flex-direction:column;gap:14px}
.rg .rg-proj{padding:16px;border-radius:22px;background:#0c1a13;border:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:12px}
.rg .rg-proj-top{display:flex;gap:14px;align-items:center}
.rg .rg-proj-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.rg .rg-proj-title{font-size:14.5px;line-height:1.5;font-weight:600;text-align:left}
.rg .rg-proj-title.none{text-align:right;opacity:.6;font-weight:500}
.rg .rg-chips-s{display:flex;flex-wrap:wrap;gap:6px}
.rg .rg-chips-s span{font-size:12px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.08)}
.rg .rg-chips-s span.on{background:rgba(52,211,153,.15);color:#6ee7b7}
.rg .rg-ring{flex:none;width:78px;height:78px;border-radius:50%;padding:0;background:conic-gradient(#34d399 0 var(--p),rgba(255,255,255,.1) var(--p) 100%);display:grid;place-items:center;color:inherit}
.rg .rg-ring>span{width:64px;height:64px;border-radius:50%;background:#0c1a13;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.rg .rg-ring b{font-size:20px}.rg .rg-ring small{font-size:10.5px;opacity:.65}
.rg .rg-proj-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08);font-size:13px;opacity:.95}
.rg .rg-proj-foot>span{opacity:.7;white-space:nowrap}
.rg .rg-proj-team span:not(.rg-avs){white-space:nowrap}
.rg .rg-proj-team{display:flex;align-items:center;gap:8px;color:#6ee7b7;font-size:13px;min-height:40px}
.rg .rg-avs{display:inline-flex;align-items:center;padding-inline-start:6px}
.rg .rg-avs .rg-av{margin-inline-start:-6px;box-shadow:0 0 0 2px #0c1a13}
.rg .rg-avs em{font-style:normal;margin-inline-start:6px;font-size:13px;font-weight:600}
.rg .rg-avs.sm .rg-av{margin-inline-start:-5px;box-shadow:0 0 0 2px #07120d}
.rg .rg-av{flex:none;display:inline-grid;place-items:center;border-radius:50%;color:#04140c;font-weight:800;line-height:1}
.rg .rg-next{padding:16px;border-radius:22px;background:#34d399;color:#04140c;display:flex;flex-direction:column;gap:6px}
.rg .rg-next-k{font-size:12.5px;font-weight:700;opacity:.75}
.rg .rg-next>b{font-size:21px}
.rg .rg-next>span{font-size:14.5px;line-height:1.6}
.rg .rg-next-f{display:flex;align-items:center;justify-content:space-between;margin-top:6px}
.rg .rg-next .rg-avs .rg-av{box-shadow:0 0 0 2px #34d399}
.rg .rg-next-f button{display:inline-flex;align-items:center;gap:6px;height:46px;padding:0 22px;border-radius:999px;background:#04140c;color:#34d399;font-weight:700;font-size:15.5px}
.rg .rg-sup{padding:12px 14px;border-radius:16px;border:1px solid rgba(250,204,21,.45);background:rgba(250,204,21,.08);display:flex;flex-direction:column;gap:10px;font-size:14.5px;line-height:1.6}
.rg .rg-sup b{color:#fde68a}
.rg .rg-sup-b{display:flex;gap:8px;flex-wrap:wrap}
.rg .rg-sup-b button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #fde68a;color:#fde68a;font-size:13.5px}
.rg .rg-sup-b button.ghost{border-color:rgba(253,230,138,.35);opacity:.85}
.rg .rg-stepv{display:flex;flex-direction:column;gap:14px;padding-top:6px}
.rg .rg-top{justify-content:flex-end}
body.rg-noft .pd-footer{display:none}
.rg .rg-part{display:flex;flex-direction:column;gap:12px}
.rg .rg-part-q{margin:0;font-size:23px;line-height:1.4;font-weight:800}
.rg .rg-lead{font-size:14.5px;line-height:1.75;opacity:.8}
.rg .rg-live{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:rgba(52,211,153,.1);border:1px solid rgba(52,211,153,.4)}
.rg .rg-live b{font-size:28px;line-height:1;color:#6ee7b7}
.rg .rg-live span{font-size:13.5px;line-height:1.6}
.rg .rg-acts{display:flex;gap:8px;align-items:center;margin-top:8px}
.rg .rg-act-b{flex:none;width:50px;height:52px;border-radius:16px;border:1px solid rgba(255,255,255,.16);display:grid;place-items:center;color:inherit}
.rg .rg-act-b:disabled{opacity:.3}
.rg .rg-act-n{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:52px;border-radius:16px;background:#34d399;color:#04140c;font-weight:800;font-size:16px}
.rg .rg-group-h h2{margin:0;font-size:22px}.rg .rg-group-h span{font-size:13px;opacity:.65}
.rg .rg-mem-l{display:flex;flex-direction:column;gap:8px}
.rg .rg-mem{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:#0c1a13}
.rg .rg-mem-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.rg .rg-mem-t input,.rg .rg-mem-t select{min-height:36px;padding:6px 10px;font-size:14px;background:transparent}
.rg .rg-mem-t input{font-weight:700;border-color:transparent}
.rg .rg-mem-t small{font-size:12px;opacity:.6;line-height:1.5}
.rg .rg-st{flex:none;min-width:62px;min-height:36px;padding:0 10px;border-radius:999px;font-size:12.5px;font-weight:600}
.rg .rg-st.s0{background:rgba(255,255,255,.08);color:#d1d5db}
.rg .rg-st.s1{background:rgba(250,204,21,.16);color:#fde68a}
.rg .rg-st.s2{background:rgba(52,211,153,.16);color:#6ee7b7}
.rg .rg-stage{display:flex;flex-wrap:wrap;gap:6px}
.rg .rg-stage::-webkit-scrollbar{display:none}
.rg .rg-stage button{flex:none;min-height:38px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.06);color:inherit;font-size:13px;opacity:.75}
.rg .rg-stage button.done::after{content:' ✓'}
.rg .rg-stage button.on{background:#34d399;color:#04140c;opacity:1;font-weight:700}
.rg .rg-checks.col{display:flex;flex-direction:column;align-items:stretch;gap:2px;padding:6px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03)}
html.pd-light .rg .rg-checks.col{background:#fff;border-color:rgba(11,42,28,.12)}
.rg .rg-checks.col label{display:flex;justify-content:flex-start;gap:10px;align-items:center;min-height:44px;font-size:14.5px;text-align:start}
.rg .rg-checks.col label+label{border-top:1px solid rgba(255,255,255,.06)}
html.pd-light .rg .rg-checks.col label+label{border-color:rgba(11,42,28,.07)}
.rg .rg-checks.col input{width:20px;height:20px;accent-color:#34d399}
html.pd-light .rg .rg-proj,html.pd-light .rg .rg-mem{background:#fff;border-color:rgba(11,42,28,.12)}
html.pd-light .rg .rg-ring>span{background:#fff}
html.pd-light .rg .rg-ring{background:conic-gradient(#10b981 0 var(--p),rgba(11,42,28,.1) var(--p) 100%)}
html.pd-light .rg .rg-proj-foot{border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-chips-s span{background:rgba(11,42,28,.06)}
html.pd-light .rg .rg-chips-s span.on,html.pd-light .rg .rg-proj-team,html.pd-light .rg .rg-live b{color:#047857}
html.pd-light .rg .rg-avs .rg-av{box-shadow:0 0 0 2px #fff}
html.pd-light .rg .rg-sup{background:#fffbeb;border-color:#f59e0b}
html.pd-light .rg .rg-sup b,html.pd-light .rg .rg-sup-b button{color:#92400e;border-color:#d97706}
html.pd-light .rg .rg-act-b{border-color:rgba(11,42,28,.18)}
html.pd-light .rg .rg-st.s0{background:rgba(11,42,28,.06);color:#374151}
html.pd-light .rg .rg-st.s1{background:#fef3c7;color:#92400e}
html.pd-light .rg .rg-st.s2{background:#d1fae5;color:#065f46}
html.pd-light .rg .rg-stage button{background:rgba(11,42,28,.06)}
html.pd-light .rg .rg-live{background:#ecfdf5}

.rg .rg-synced{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#6ee7b7;text-align:right;min-height:28px}
.rg .rg-synced i,.rg .rg-dot{flex:none;width:8px;height:8px;border-radius:50%;background:#34d399}
.rg .rg-synced i.offline,.rg .rg-dot.offline{background:#fbbf24}.rg .rg-synced i.syncing,.rg .rg-dot.syncing{background:#60a5fa}
.rg .rg-share{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;border:1px solid rgba(52,211,153,.35);background:rgba(52,211,153,.06);font-size:14px;line-height:1.7}
.rg .rg-share>b{font-size:16px}
.rg .rg-share small{font-size:12.5px;opacity:.7}
.rg .rg-share-top{display:flex;align-items:center;gap:8px;font-size:13px}
.rg .rg-share-top>span:nth-child(2){flex:1}
.rg .rg-ic{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.16);color:inherit}
.rg .rg-code{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px;border-radius:14px;background:rgba(0,0,0,.25)}
.rg .rg-code span{font-size:12px;opacity:.65}.rg .rg-code b{font-size:26px;letter-spacing:.18em;font-family:ui-monospace,monospace;color:#6ee7b7}
.rg .rg-joined{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:13px}
.rg .rg-joined span{display:inline-flex;align-items:center;gap:5px}
.rg .rg-share-2{display:flex;flex-direction:column;gap:4px;align-items:flex-start}
.rg .rg-or{font-size:12.5px;opacity:.6;text-align:center}
.rg .rg-join{display:flex;gap:8px}
.rg .rg-join input{flex:1;text-transform:uppercase;letter-spacing:.12em;font-family:ui-monospace,monospace}
html.pd-light .rg .rg-synced{color:#047857}
html.pd-light .rg .rg-share{background:#f0fdf4;border-color:#86efac}
html.pd-light .rg .rg-code{background:#fff}html.pd-light .rg .rg-code b{color:#047857}
html.pd-light .rg .rg-ic{border-color:rgba(11,42,28,.18)}

/* 2026-12-04: one navigation layer — top bar (56px) in a step, the group and the file; a 4px bar for the step's questions */
.rg .rg-tb{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;min-height:56px;margin:0 -16px;padding:6px 16px;background:rgba(6,17,12,.94);backdrop-filter:blur(10px);border-bottom:1px solid rgba(255,255,255,.08)}
.rg .rg-tb>b{flex:1;min-width:0;display:flex;flex-direction:column;font-size:15.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rg .rg-tb>b small{font-size:11.5px;font-weight:500;opacity:.6}
.rg .rg-tb-b{flex:none;display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.16);color:inherit;font-size:13.5px;font-weight:600}
.rg .rg-pb{display:flex;align-items:center;gap:10px}
.rg .rg-pb::before{content:'';flex:1;order:1;height:4px;border-radius:2px;background:rgba(255,255,255,.1)}
.rg .rg-pb i{order:0;display:none}
.rg .rg-pb{position:relative}
.rg .rg-pb i{display:block;position:absolute;inset-inline-start:0;top:50%;height:4px;margin-top:-2px;border-radius:2px;background:#34d399;max-width:calc(100% - 52px)}
.rg .rg-pb span{order:2;flex:none;font-size:12px;opacity:.65;min-width:42px;text-align:end}
.rg .rg-top{display:flex;align-items:center;justify-content:flex-end;gap:8px}
.rg .rg-hero{position:relative}
.rg .rg-menu{position:absolute;inset-inline-end:16px;top:56px;z-index:20;display:flex;flex-direction:column;min-width:220px;padding:6px;border-radius:18px;background:#0c1a13;border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 50px -20px rgba(0,0,0,.8)}
.rg .rg-menu button{display:flex;align-items:center;gap:10px;min-height:46px;padding:0 12px;border-radius:12px;color:inherit;font-size:14.5px;text-align:start}
.rg .rg-menu button:hover{background:rgba(255,255,255,.06)}
.rg .rg-menu button.bad{color:#fca5a5}
.rg .rg-menu .rg-confirm{padding:8px 10px}
/* the map: 5 stages in one line (28px points), the chosen stage's steps under it */
.rg .rg-path{display:flex;flex-direction:column;gap:10px}
.rg .rg-path-dots{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));position:relative}
.rg .rg-path-dots::before{content:'';position:absolute;top:14px;inset-inline:10%;height:2px;background:rgba(255,255,255,.12)}
.rg .rg-pd{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 2px 8px;color:inherit;border-radius:14px}
.rg .rg-pd-c{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;border:2px solid rgba(255,255,255,.3);background:#06110c;box-sizing:border-box}
.rg .rg-pd-t{font-size:11.5px;line-height:1.35;text-align:center;opacity:.65}
.rg .rg-pd.done .rg-pd-c{background:#34d399;border-color:#34d399;color:#04140c}
.rg .rg-pd.now .rg-pd-c{border:3px solid #34d399;box-shadow:0 0 0 4px rgba(52,211,153,.18)}
.rg .rg-pd.now .rg-pd-t,.rg .rg-pd.sel .rg-pd-t{opacity:1;font-weight:700}
.rg .rg-pd.sel{background:rgba(255,255,255,.05)}
.rg .rg-path-steps,.rg .rg-file-l{display:flex;flex-direction:column;border-radius:18px;border:1px solid rgba(255,255,255,.1);overflow:hidden}
.rg .rg-ps,.rg .rg-fr{display:flex;align-items:center;gap:12px;min-height:58px;padding:10px 14px;color:inherit;text-align:start}
.rg .rg-ps+.rg-ps,.rg .rg-fr+.rg-fr{border-top:1px solid rgba(255,255,255,.07)}
.rg .rg-ps-dot{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.3);box-sizing:border-box;display:grid;place-items:center;color:#04140c}
.rg .rg-ps.done .rg-ps-dot,.rg .rg-fr.ok .rg-ps-dot{background:#34d399;border-color:#34d399}
.rg .rg-ps.now .rg-ps-dot{border:3px solid #34d399}
.rg .rg-ps-t,.rg .rg-fr-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.rg .rg-ps-t b,.rg .rg-fr-t b{font-size:15px}
.rg .rg-ps-t small,.rg .rg-fr-t small{font-size:12.5px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rg .rg-ps.now b{color:#6ee7b7}
.rg .rg-ps>svg,.rg .rg-fr>svg{flex:none;opacity:.5}
.rg .rg-file-v{display:flex;flex-direction:column;gap:14px;padding-top:6px}
.rg .rg-file-v>.rg-act-n{flex:none;width:100%;min-height:52px;justify-content:center}
.rg .rg-file-sum{font-size:14.5px;opacity:.85}.rg .rg-file-sum b{font-size:26px;margin-inline-end:4px;color:#6ee7b7}
html.pd-light .rg .rg-tb{background:rgba(255,255,255,.95);border-color:rgba(11,42,28,.1)}
html.pd-light .rg .rg-tb-b{border-color:rgba(11,42,28,.18)}
html.pd-light .rg .rg-pb::before{background:rgba(11,42,28,.1)}
html.pd-light .rg .rg-pb i{background:#10b981}
html.pd-light .rg .rg-menu{background:#fff;border-color:rgba(11,42,28,.14);box-shadow:0 20px 40px -20px rgba(16,90,60,.35)}
html.pd-light .rg .rg-menu button:hover{background:rgba(11,42,28,.05)}
html.pd-light .rg .rg-menu button.bad{color:#b91c1c}
html.pd-light .rg .rg-path-dots::before{background:rgba(11,42,28,.12)}
html.pd-light .rg .rg-pd-c{background:#fff;border-color:rgba(11,42,28,.3)}
html.pd-light .rg .rg-pd.done .rg-pd-c{background:#10b981;border-color:#10b981;color:#fff}
html.pd-light .rg .rg-pd.now .rg-pd-c{border-color:#10b981}
html.pd-light .rg .rg-pd.sel{background:rgba(11,42,28,.05)}
html.pd-light .rg .rg-path-steps,html.pd-light .rg .rg-file-l{background:#fff;border-color:rgba(11,42,28,.12)}
html.pd-light .rg .rg-ps+.rg-ps,html.pd-light .rg .rg-fr+.rg-fr{border-color:rgba(11,42,28,.08)}
html.pd-light .rg .rg-ps-dot{border-color:rgba(11,42,28,.3)}
html.pd-light .rg .rg-ps.done .rg-ps-dot,html.pd-light .rg .rg-fr.ok .rg-ps-dot{background:#10b981;border-color:#10b981;color:#fff}
html.pd-light .rg .rg-ps.now .rg-ps-dot{border-color:#10b981}
html.pd-light .rg .rg-ps.now b,html.pd-light .rg .rg-file-sum b{color:#047857}

/* long screens made short (2026-12-04): the chosen type, the two type choices, one «شو بيعني كل جزء؟», the writing order */
.rg .rg-chosen{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:18px;border:2px solid #34d399;background:rgba(52,211,153,.08)}
.rg .rg-chosen>span{flex:1;display:flex;flex-direction:column;gap:2px}.rg .rg-chosen b{font-size:16px}.rg .rg-chosen small{font-size:12.5px;opacity:.65;text-align:start}
.rg .rg-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rg .rg-two button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:84px;padding:14px;border-radius:18px;border:1px solid rgba(255,255,255,.16);color:inherit;text-align:start}
.rg .rg-two b{font-size:15.5px}.rg .rg-two small{font-size:12.5px;opacity:.65}
.rg .rg-parts-dl{display:flex;flex-direction:column;gap:12px;margin:0}
.rg .rg-parts-dl dt{font-size:14px;margin-bottom:2px}.rg .rg-parts-dl dd{margin:0;font-size:13.5px;line-height:1.6}
.rg .rg-plan{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;border-radius:18px;border:1px solid rgba(255,255,255,.1);overflow:hidden}
.rg .rg-plan li+li{border-top:1px solid rgba(255,255,255,.07)}
.rg .rg-plan button{width:100%;display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 14px;color:inherit;text-align:start}
.rg .rg-plan-n{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;background:rgba(52,211,153,.15);color:#6ee7b7}
.rg .rg-plan-t{flex:1;display:flex;flex-direction:column;gap:1px}.rg .rg-plan-t small{font-size:12px;opacity:.6}.rg .rg-plan-t b{font-size:14.5px;text-align:start}
.rg .rg-plan button>svg{flex:none;opacity:.5;transition:transform .2s}.rg .rg-plan li.on button>svg{transform:rotate(180deg)}
.rg .rg-plan p{margin:0;padding:0 14px 14px 52px;font-size:13.5px;line-height:1.7;opacity:.85}
.rg[dir=rtl] .rg-plan p,.rg .rg-plan p[dir=rtl]{padding:0 52px 14px 14px}
html.pd-light .rg .rg-chosen{border-color:#10b981;background:rgba(16,185,129,.07)}
html.pd-light .rg .rg-two button{background:#fff;border-color:rgba(11,42,28,.16)}
html.pd-light .rg .rg-plan{background:#fff;border-color:rgba(11,42,28,.12)}
html.pd-light .rg .rg-plan li+li{border-color:rgba(11,42,28,.08)}
html.pd-light .rg .rg-plan-n{background:rgba(16,185,129,.12);color:#047857}
`;
