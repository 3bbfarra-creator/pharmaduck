/* «مساعد مشروع التخرج»: the map (home) and «ملف المشروع».
   The map answers «وين واصلين وشو الجاي؟» at a glance: the project, days left, one next step, a question for the
   supervisor when there is one, and the road: 5 stages in one line (2026-12-04; the 8 steps grouped, STAGES), with the
   steps of the chosen stage under it. «ملف المشروع» shows what the project has so far, item by item, and downloads it.
   2026-12-05 (owner): the group (board, invite link, shared project) is gone; the work stays on the student's device. */
import React, { useLayoutEffect, useRef, useState } from 'react';
import { BookLogo } from '@/components/PdUi';
import { play, whenSeen } from '@/lib/anim';
import { Check, ArrowLeft, Download, Copy, ChevronLeft } from 'lucide-react';
import { REVIEW_TYPES, FRAMEWORKS, METHODS, methodOf, parseTitle, isExp } from '@/lib/reviewGuide/types.js';
import { prismaMath, teamOf } from '@/lib/reviewGuide/checks.js';
import { sections, SYNTHESIS } from '@/lib/reviewGuide/writing.js';
import { downloadDocx } from '@/lib/reviewGuide/lazy.js';
import { projectFile } from './stepsC.jsx';
import { conceptsFor } from './stepsB.jsx';
import { buildSearch } from '@/lib/reviewGuide/search.js';
import { TOOLS } from '@/lib/reviewGuide/appraisal.js';

/* the 8 steps shown as 5 stages on the map (the steps themselves are unchanged) */
export const STAGES = [
  { t: 'السؤال', steps: ['project', 'question'] },
  { t: 'الخطة', steps: ['criteria'] },
  { t: 'البحث', steps: ['search'] },
  { t: 'الفرز والتقييم', steps: ['screen', 'appraise'] },
  { t: 'الكتابة', steps: ['synth', 'write'] }
];
const stageOfStep = (id) => STAGES.findIndex((g) => g.steps.includes(id));

const NEXT = {
  project: 'اكتب عنوانك واختار نوعه — دقيقتين.',
  question: 'قسّم سؤالك لأجزاء، والأداة بتعبيها من عنوانك.',
  criteria: 'مين بيدخل بمراجعتك ومين لأ — الأداة بتقترح.',
  search: 'الأداة بتجيب كلمات البحث من PubMed، إنت بس راجعها.',
  screen: 'افرز على Rayyan وسجّل الأرقام هون، وبتطلع رسمة PRISMA جاهزة.',
  appraise: 'جدول الاستخراج وتقييم جودة كل دراسة.',
  synth: 'حوّل الجدول لجواب على سؤالك.',
  write: 'كل قسم مع جمل جاهزة ومسودة من أرقامكم.'
};
/* lab and animal projects (2026-12-05) */
const NEXT_EXP = {
  criteria: 'هدف عام وأهداف خاصة، والمدة والمكان.',
  search: 'كلمات البحث للـ Literature review من PubMed.',
  synth: 'المتوسطات، الاختبار الإحصائي، والرسومات.',
  write: 'فصول الكلية مع جمل جاهزة ومسودة المواد والطرق.'
};
const nextText = (st, id) => (isExp(st.type) && NEXT_EXP[id]) || NEXT[id];
/* what each step has so far, in a few words, under its name on the road */
function summary(st, id) {
  const T = REVIEW_TYPES[st.type || 'sr'];
  const m = prismaMath(st.prisma || {});
  switch (id) {
    case 'project': return st.type ? `${T.ar} · ${methodOf(st).M.name}` : '';
    case 'question': { const fw = FRAMEWORKS[T.fw.includes(st.fw) ? st.fw : T.fw[0]]; return fw ? fw.name : ''; }
    case 'criteria': {
      if (isExp(st.type)) { const n = ((st.obj || {}).spec || []).filter(Boolean).length; return String((st.obj || {}).gen || '').trim() ? `هدف عام + ${n} خاصة${st.protocolOnly ? ' · بروتوكول' : ''}` : ''; }
      const c = st.crit || {}; const n = (c.inc || []).length + (c.exc || []).length; return n ? `${n} معايير` : '';
    }
    case 'search': return m.identified ? `${m.identified.toLocaleString('en')} نتيجة` : '';
    case 'screen': return (st.prisma || {}).done ? `${m.included} دراسة مشمولة` : '';
    case 'appraise': return (st.studies || []).length ? `${st.studies.length} دراسة` : '';
    case 'synth': { const S = SYNTHESIS[methodOf(st).synth] || SYNTHESIS[T.synth]; const n = S.steps.filter((_, i) => (st.synthDone || {})[i]).length; return n ? `${n}/${S.steps.length}` : ''; }
    case 'write': { const L = sections(st, m); const n = L.filter((x) => (st.writeDone || {})[x.h]).length; return n ? `${n}/${L.length} أقسام` : ''; }
    default: return '';
  }
}

/* «بدّه المشرف»: decisions the tool should not make for the group, each with a short message ready to send */
function supervisorAsks(st, steps) {
  const out = [];
  if (!st.type) return out;
  const T = REVIEW_TYPES[st.type];
  const MO = methodOf(st);
  const dr = st.supervisor ? `دكتور ${st.supervisor}` : 'دكتور';
  const title = String(st.title || '').trim() || '[عنوان البحث]';
  const msg = (q) => `مرحبا ${dr}،\nبخصوص مشروعنا «${title}»:\n${q}\nوشكراً.`;
  const parsed = parseTitle(st.title);
  if (st.typeFrom === 'pick' && !(parsed && parsed.type === st.type)) out.push({ id: 'type', t: `نوع المراجعة: ${T.ar}؟`, msg: msg(`ناويين نعمله ${T.en} (${T.ar}). بتوافق على هالنوع؟`) });
  if (MO.id !== MO.list[0]) out.push({ id: 'method', t: `نتبع ${MO.M.name} بدل ${METHODS[MO.list[0]].name}؟`, msg: msg(`بدنا نتبع منهجية ${MO.en || MO.M.name}. بتوافق؟`) });
  const critDone = steps.find((x) => x.id === 'criteria').done(st);
  if (T.reg && critDone && !st.regId) out.push({ id: 'reg', t: `نسجّل البروتوكول على ${T.reg}؟`, msg: msg(`خلصنا البروتوكول. لازم نسجّله على ${T.reg} قبل الفرز، ولا بيكفي يكون مكتوب؟`) });
  if ((st.step || 0) >= 3) out.push({ id: 'dbs', t: 'بيكفي PubMed + Europe PMC + Cochrane؟', msg: msg('ناويين نبحث بـ PubMed وEurope PMC وCochrane Library (كلها مجانية)، وGoogle Scholar كمصدر إضافي. بيكفوا؟') });
  return out.filter((x) => !(st.supDone || {})[x.id]);
}

let lastStage = null;   // where the duck stood the last time the map was on screen (this visit)

export function MapView({ st, set, steps, open, openFile, fresh }) {
  const T = st.type && REVIEW_TYPES[st.type];
  const doneN = steps.filter((x) => x.done(st)).length;
  const TT = REVIEW_TYPES[st.type || 'sr'];
  const nextK = steps.findIndex((x) => !x.done(st) && !(x.opt && x.opt(TT)));
  const days = st.deadline ? Math.ceil((new Date(st.deadline + 'T23:59:59') - new Date()) / 86400000) : null;
  const asks = supervisorAsks(st, steps);
  const ask = asks[0];
  const [copied, setCopied] = useState(false);
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch (e) { /* no clipboard */ } };
  const pct = Math.round((doneN / steps.length) * 100);
  // a stage is done when its steps are (a step that is optional for this review type does not hold it back)
  const stepIx = (id) => steps.findIndex((x) => x.id === id);
  const stageDone = (g) => g.steps.every((id) => { const x = steps[stepIx(id)]; return x.done(st) || (x.opt && x.opt(TT)); });
  const nowStage = nextK >= 0 ? stageOfStep(steps[nextK].id) : STAGES.length - 1;
  const stagesDone = STAGES.filter(stageDone).length;
  // «البطة بتمشي بطريق مشروع التخرج» (2026-12-24): a finished stage, and the duck walks to the next with the line coloured behind it
  const road = useRef(null);
  useLayoutEffect(() => {
    const from = lastStage, box = road.current;
    lastStage = nowStage;
    if (from == null || from >= nowStage || !box) return undefined;
    const n = STAGES.length - 1, duck = box.querySelector('.rg-duck'), d = nowStage - from, w = duck.offsetWidth * d;
    return whenSeen(box, () => {
      play(box.querySelector('.rg-done'), [{ transform: `scaleX(${from / n})` }, { transform: `scaleX(${nowStage / n})` }], 1200, 150, 'linear');
      play(duck.firstElementChild, Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${w * (1 - i / 8)}px,${i % 2 ? -4 : 0}px) scaleX(-1) rotate(${i % 8 ? (i % 2 ? -9 : 9) : 0}deg)` })), 1200, 150, 'linear');
    });
  }, [nowStage]);
  const [pick, setPick] = useState(null);
  const shownStage = pick == null ? nowStage : pick;
  return (
    <div className="rg-map">
      {!fresh && <div className="rg-proj">
        <div className="rg-proj-top">
          <div className="rg-proj-t">
            {String(st.title || '').trim()
              ? <div dir="ltr" className="rg-proj-title">{st.title}</div>
              : <div className="rg-proj-title none">مشروع جديد — لسا ما كتبت العنوان</div>}
            <div className="rg-chips-s">
              {T && <span className="on">{T.ar}</span>}
              {T && <span>{methodOf(st).M.name}</span>}
              {teamOf(st) > 1 && <span>{teamOf(st)} طلاب</span>}
            </div>
          </div>
          <button type="button" className="rg-ring" style={{ '--p': `${pct}%` }} onClick={() => open(0, 3)} aria-label={days == null ? 'حط موعد التسليم' : `باقي ${days} يوم للتسليم`}>
            <span>{days == null ? <><b>—</b><small>حط الموعد</small></> : days >= 0 ? <><b>{days}</b><small>يوم باقي</small></> : <><b>!</b><small>فات الموعد</small></>}</span>
          </button>
        </div>
        <div className="rg-proj-foot">
          <span>{stagesDone} من {STAGES.length} مراحل</span>
          <button type="button" className="rg-proj-team" onClick={openFile}>ملف المشروع <ArrowLeft size={15} aria-hidden="true" /></button>
        </div>
      </div>}

      {nextK >= 0 ? (
        <div className="rg-next">
          <span className="rg-next-k">{doneN === 0 ? 'من هون بتبلش' : 'خطوتك الجاية'} · المرحلة {nowStage + 1} من {STAGES.length}</span>
          <b>{steps[nextK].t}</b>
          <span>{nextText(st, steps[nextK].id)}</span>
          <div className="rg-next-f">
            <span />
            <button type="button" onClick={() => open(nextK)}>{doneN === 0 ? 'يلا نبلش' : 'كمّل'} <ArrowLeft size={17} aria-hidden="true" /></button>
          </div>
        </div>
      ) : (
        <div className="rg-next">
          <span className="rg-next-k">خلصتوا كل الخطوات</span>
          <b>جاهزين للتسليم والمناقشة</b>
          <span>نزّلوا ملف المشرف، وتدرّبوا على أسئلة المناقشة.</span>
          <div className="rg-next-f"><span /><button type="button" onClick={() => open(steps.length - 1, 2)}>أسئلة المناقشة <ArrowLeft size={17} aria-hidden="true" /></button></div>
        </div>
      )}

      {ask && (
        <div className="rg-sup">
          <span><b>بدّه المشرف:</b> {ask.t}</span>
          <div className="rg-sup-b">
            <button type="button" onClick={() => copy(ask.msg)}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {copied ? 'انتسخت' : 'انسخ رسالة'}</button>
            <button type="button" className="ghost" onClick={() => set({ supDone: { ...(st.supDone || {}), [ask.id]: true } })}><Check size={15} aria-hidden="true" /> المشرف جاوب</button>
          </div>
        </div>
      )}

      <div className="rg-path" aria-label="الطريق">
        <div className="rg-path-dots" ref={road}>
          <i className="rg-done" aria-hidden="true" style={{ transform: `scaleX(${nowStage / (STAGES.length - 1)})` }} />
          <span className="rg-duck" aria-hidden="true" style={{ transform: `translateX(${nowStage * -100}%)` }}><span><BookLogo size={34} /></span></span>
          {STAGES.map((g, k) => {
            const d = stageDone(g);
            return (
              <button key={g.t} type="button" className={`rg-pd${d || k <= nowStage ? ' done' : ''}${k === nowStage && !d ? ' now' : ''}${k === shownStage ? ' sel' : ''}`}
                aria-pressed={k === shownStage} onClick={() => setPick(k)}>
                <span className="rg-pd-c" aria-hidden="true" />
                <span className="rg-pd-t">{g.t}{d && <span className="sr-only"> (خلصت)</span>}</span>
              </button>
            );
          })}
        </div>
        <div className="rg-path-steps">
          {STAGES[shownStage].steps.map((id) => {
            const k = stepIx(id), x = steps[k], d = x.done(st), opt = x.opt && x.opt(TT);
            const sub = k === nextK && !d ? 'أنت هون' : summary(st, id) || (opt ? 'اختيارية لنوعكم' : d ? 'خلصت' : 'لسا');
            return (
              <button key={id} type="button" className={`rg-ps${d ? ' done' : ''}${k === nextK ? ' now' : ''}`} onClick={() => open(k)}>
                <span className="rg-ps-dot">{d && <Check size={13} strokeWidth={3} aria-hidden="true" />}</span>
                <span className="rg-ps-t"><b>{x.t}</b><small>{sub}</small></span>
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* «ملف المشروع» (2026-12-04): what the project has so far, item by item. Each row says whether it is ready and opens
   the question where it is written; the bottom downloads the file for the supervisor as a Word file (docx.js). */
export function FileView({ st, steps, open }) {
  const T = REVIEW_TYPES[st.type || 'sr'];
  const fwId = T.fw.includes(st.fw) ? st.fw : T.fw[0];
  const fw = FRAMEWORKS[fwId];
  const v = (st.q && st.q[fwId]) || {};
  const crit = st.crit || {};
  const m = prismaMath(st.prisma || {});
  const pubmed = buildSearch('pubmed', conceptsFor(st).filter((c) => c.on), (st.search && st.search.filters) || {});
  const studies = (st.studies || []).filter((x) => TOOLS[x.tool]);
  const rated = studies.filter((x) => (x.ans || []).filter(Boolean).length >= TOOLS[x.tool].items.length).length;
  const k = (id) => steps.findIndex((x) => x.id === id);
  const title = String(st.title || '').trim();
  const qDone = steps[k('question')].done(st);
  const exp = isExp(st.type);
  const ob = st.obj || {};
  const d = st.design || {};
  const rows = exp ? [
    { t: 'العنوان', ok: !!title, val: title, ltr: true, go: [k('project'), 0] },
    { t: 'نوع المشروع', ok: !!st.type, val: st.type ? `${T.ar}${st.protocolOnly ? ' · بروتوكول بس' : ''}` : '', go: [k('project'), 1] },
    { t: `السؤال (${fw.name})`, ok: qDone, val: qDone ? fw.q(v) : '', ltr: true, go: [k('question'), 0] },
    { t: 'الأهداف (1.3)', ok: !!String(ob.gen || '').trim(), val: String(ob.gen || '').trim() ? `هدف عام + ${(ob.spec || []).filter(Boolean).length} أهداف خاصة` : '', go: [k('criteria'), 0] },
    { t: 'التصميم والمكان', ok: !!(String(d.dur || '').trim() && String(d.setting || '').trim()), val: [d.dur, d.setting].filter(Boolean).join(' · '), ltr: true, go: [k('criteria'), 1] },
    { t: 'جملة البحث للأدبيات', ok: !!pubmed, val: pubmed, ltr: true, go: [k('search'), 0] },
    { t: 'مسودة Materials and Methods', ok: qDone && !!String(ob.gen || '').trim(), val: 'بتنكتب لحالها من اللي فوق', go: [k('write'), 1] }
  ] : [
    { t: 'العنوان', ok: !!title, val: title, ltr: true, go: [k('project'), 0] },
    { t: 'نوع المراجعة', ok: !!st.type, val: st.type ? `${T.ar} · ${methodOf(st).M.name}` : '', go: [k('project'), 1] },
    { t: `السؤال (${fw.name})`, ok: qDone, val: qDone ? fw.q(v) : '', ltr: true, go: [k('question'), 0] },
    { t: 'معايير الاختيار', ok: (crit.inc || []).length > 0, val: (crit.inc || []).length ? `${(crit.inc || []).length} للإدخال · ${(crit.exc || []).length} للاستبعاد` : '', go: [k('criteria'), 0] },
    { t: 'جملة البحث', ok: !!pubmed, val: pubmed, ltr: true, go: [k('search'), 0] },
    { t: 'أرقام PRISMA', ok: !!(st.prisma || {}).done, val: (st.prisma || {}).done ? `${m.identified.toLocaleString('en')} نتيجة ← ${m.included} دراسة مشمولة` : '', go: [k('screen'), 0] },
    ...(T.appraisal !== 'none' ? [{ t: 'تقييم الجودة', ok: studies.length > 0 && rated === studies.length, val: studies.length ? `${rated} من ${studies.length} دراسة` : '', go: [k('appraise'), 2] }] : []),
    { t: 'مسودة الـ Methods', ok: qDone && (crit.inc || []).length > 0 && !!pubmed, val: 'بتنكتب لحالها من اللي فوق', go: [k('write'), 1] }
  ];
  const ready = rows.filter((r) => r.ok).length;
  return (
    <div className="rg-file-v">
      <div className="rg-file-sum"><b>{ready}</b> من {rows.length} جاهزين</div>
      <div className="rg-file-l">
        {rows.map((r) => (
          <button key={r.t} type="button" className={`rg-fr${r.ok ? ' ok' : ''}`} onClick={() => open(r.go[0], r.go[1])}>
            <span className="rg-ps-dot">{r.ok && <Check size={13} strokeWidth={3} aria-hidden="true" />}</span>
            <span className="rg-fr-t"><b>{r.t}</b>{r.val ? <small dir={r.ltr ? 'ltr' : 'rtl'}>{r.val}</small> : <small>لسا</small>}</span>
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
        ))}
      </div>
      <button type="button" className="rg-act-n" onClick={() => downloadDocx(projectFile(st), 'graduation-project.docx')}><Download size={18} aria-hidden="true" /> نزّل ملف Word للمشرف</button>
      <div className="rg-dim">الملف فيه كل اللي فوق، مع جمل البحث لكل قاعدة بيانات ومسودة الـ Methods.</div>
    </div>
  );
}
