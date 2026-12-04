/* «مساعد مشروع التخرج»: the map (home), «ملف المشروع» and the group board.
   The map answers «وين واصلين وشو الجاي؟» at a glance: the project, days left, one next step, a question for the
   supervisor when there is one, and the road: 5 stages in one line (2026-12-04; the 8 steps grouped, STAGES), with the
   steps of the chosen stage under it. «ملف المشروع» shows what the project has so far, item by item, and downloads it.
   The group board splits the work between the 4–6 students;
   for now it is kept on this device (sharing it between the group's devices comes with accounts). */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowLeft, Download, Copy, Users, Share2, Loader2, LogOut, RefreshCw, CloudOff, ChevronLeft, Plus, X } from 'lucide-react';
import { REVIEW_TYPES, FRAMEWORKS, METHODS, methodOf, parseTitle } from '@/lib/reviewGuide/types.js';
import { prismaMath, teamOf } from '@/lib/reviewGuide/checks.js';
import { teamRoles, sections, SYNTHESIS } from '@/lib/reviewGuide/writing.js';
import { downloadText } from '@/lib/reviewGuide/prisma.js';
import { projectFile } from './stepsC.jsx';
import { conceptsFor } from './stepsB.jsx';
import { buildSearch } from '@/lib/reviewGuide/search.js';
import { TOOLS } from '@/lib/reviewGuide/appraisal.js';
import { Av, Seg } from './ui.jsx';
import { createGroup, joinGroup, leaveGroup, inviteUrl, groupsAvailable } from '@/lib/reviewGuide/group.js';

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
  screen: 'سجّل أرقام الفرز، وبتطلع رسمة PRISMA جاهزة.',
  appraise: 'جدول الاستخراج وتقييم جودة كل دراسة.',
  synth: 'حوّل الجدول لجواب على سؤالك.',
  write: 'كل قسم مع جمل جاهزة ومسودة من أرقامكم.'
};
/* what each step has so far, in a few words, under its name on the road */
function summary(st, id) {
  const T = REVIEW_TYPES[st.type || 'sr'];
  const m = prismaMath(st.prisma || {});
  switch (id) {
    case 'project': return st.type ? `${T.ar} · ${methodOf(st).M.name}` : '';
    case 'question': { const fw = FRAMEWORKS[T.fw.includes(st.fw) ? st.fw : T.fw[0]]; return fw ? fw.name : ''; }
    case 'criteria': { const c = st.crit || {}; const n = (c.inc || []).length + (c.exc || []).length; return n ? `${n} معايير` : ''; }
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

export function MapView({ st, set, steps, open, openGroup, openFile, sync, fresh }) {
  const T = st.type && REVIEW_TYPES[st.type];
  const doneN = steps.filter((x) => x.done(st)).length;
  const TT = REVIEW_TYPES[st.type || 'sr'];
  const nextK = steps.findIndex((x) => !x.done(st) && !(x.opt && x.opt(TT)));
  const members = membersOf(st);
  const days = st.deadline ? Math.ceil((new Date(st.deadline + 'T23:59:59') - new Date()) / 86400000) : null;
  const asks = supervisorAsks(st, steps);
  const ask = asks[0];
  const [copied, setCopied] = useState(false);
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch (e) { /* no clipboard */ } };
  const onStep = (k) => members.map((x, i) => ({ ...x, i })).filter((x) => x.step === k);
  const working = members.filter((x) => x.status === 1).length;
  const finished = members.filter((x) => x.status === 2).length;
  const pct = Math.round((doneN / steps.length) * 100);
  // a stage is done when its steps are (a step that is optional for this review type does not hold it back)
  const stepIx = (id) => steps.findIndex((x) => x.id === id);
  const stageDone = (g) => g.steps.every((id) => { const x = steps[stepIx(id)]; return x.done(st) || (x.opt && x.opt(TT)); });
  const nowStage = nextK >= 0 ? stageOfStep(steps[nextK].id) : STAGES.length - 1;
  const stagesDone = STAGES.filter(stageDone).length;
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
        {sync && sync.group && <button type="button" className="rg-synced" onClick={openGroup}><i className={sync.state} aria-hidden="true" />مشترك مع المجموعة{sync.group.by ? ` · آخر تعديل: ${sync.group.by} ${ago(sync.group.at)}` : ''}</button>}
        <div className="rg-proj-foot">
          <span>{stagesDone} من {STAGES.length} مراحل</span>
          {members.length <= 1 && <button type="button" className="rg-proj-team" onClick={openFile}>ملف المشروع <ArrowLeft size={15} aria-hidden="true" /></button>}
          {members.length > 1 && (
            <button type="button" className="rg-proj-team" onClick={openGroup}>
              <span className="rg-avs">{members.map((x, i) => <Av key={i} i={i} name={x.name} size={26} />)}</span>
              <span>{finished || working ? `${finished} خلصوا · ${working} شغّالين` : 'وزّعوا الشغل'}</span>
              <ArrowLeft size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>}

      {nextK >= 0 ? (
        <div className="rg-next">
          <span className="rg-next-k">{doneN === 0 ? 'من هون بتبلش' : 'خطوتك الجاية'} · المرحلة {nowStage + 1} من {STAGES.length}</span>
          <b>{steps[nextK].t}</b>
          <span>{NEXT[steps[nextK].id]}</span>
          <div className="rg-next-f">
            {onStep(nextK).length > 0 ? <span className="rg-avs">{onStep(nextK).map((x) => <Av key={x.i} i={x.i} name={x.name} size={26} />)}<em>معك</em></span> : <span />}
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
        <div className="rg-path-dots">
          {STAGES.map((g, k) => {
            const d = stageDone(g);
            return (
              <button key={g.t} type="button" className={`rg-pd${d ? ' done' : ''}${k === nowStage && !d ? ' now' : ''}${k === shownStage ? ' sel' : ''}`}
                aria-pressed={k === shownStage} onClick={() => setPick(k)}>
                <span className="rg-pd-c">{d ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : k + 1}</span>
                <span className="rg-pd-t">{g.t}</span>
              </button>
            );
          })}
        </div>
        <div className="rg-path-steps">
          {STAGES[shownStage].steps.map((id) => {
            const k = stepIx(id), x = steps[k], d = x.done(st), opt = x.opt && x.opt(TT);
            const who = onStep(k);
            const sub = k === nextK && !d ? 'أنت هون' : summary(st, id) || (opt ? 'اختيارية لنوعكم' : d ? 'خلصت' : 'لسا');
            return (
              <button key={id} type="button" className={`rg-ps${d ? ' done' : ''}${k === nextK ? ' now' : ''}`} onClick={() => open(k)}>
                <span className="rg-ps-dot">{d && <Check size={13} strokeWidth={3} aria-hidden="true" />}</span>
                <span className="rg-ps-t"><b>{x.t}</b><small>{sub}</small></span>
                {who.length > 0 && <span className="rg-avs sm">{who.map((w) => <Av key={w.i} i={w.i} name={w.name} size={20} />)}</span>}
                <ChevronLeft size={17} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* the group: one row per student (name, which step, how it is going), suggested roles, and the checks before moving on.
   2026-12-04 (owner): no group size to pick. Whoever opens the invite link is added to the board on their own
   (joinedRows), and a student without an account can be added by hand; rows can be removed except joined ones. */
const STATUS = ['جاي', 'شغّال', 'خلص'];
const ROLE_STEP = [7, 3, 5, 6, 7, 7];   // intro→write, search, results→appraise, discussion→synth, references→write, final read→write
export function membersOf(st) {
  return Array.isArray(st.members) ? st.members : [];
}
/* the board with every student who joined the shared project: a joined name missing from the board fills the first
   empty row or is added at the end; a name twice on the board (two devices added it at once) is kept once.
   Returns null when nothing changes. */
export function joinedRows(st, joined) {
  const cur = membersOf(st);
  const seen = new Set();
  let rows = cur.filter((m) => { const n = String(m.name || '').trim(); if (!n) return true; if (seen.has(n)) return false; seen.add(n); return true; });
  let changed = rows.length !== cur.length;
  (joined || []).forEach((name) => {
    const n = String(name || '').trim();
    if (!n || seen.has(n)) return;
    seen.add(n); changed = true;
    const k = rows.findIndex((m) => !String(m.name || '').trim());
    if (k >= 0) rows = rows.map((m, i) => (i === k ? { ...m, name: n } : m));
    else rows = [...rows, { name: n, step: null, status: 0, role: '' }];
  });
  return changed ? rows : null;
}
const CHECKS = {
  project: ['المشرف وافق على العنوان والنوع', 'كلكم متفقين على المنهجية', 'في موعد تسليم واضح'],
  question: ['السؤال مفهوم لحدا ما بيعرف الموضوع', 'كل جزء من الإطار معبّى', 'العنوان والسؤال بيحكوا نفس الشي'],
  criteria: ['المعايير مكتوبة قبل البحث', 'كل معيار بينفحص بنعم أو لأ', 'البروتوكول عند المشرف'],
  search: ['كل القواعد انبحث فيها بنفس اليوم', 'عدد النتائج متسجل لكل قاعدة', 'كله مرفوع على Rayyan'],
  screen: ['كل دراسة فرزها شخصين لحالهم', 'الخلافات انحلّت', 'أسباب الاستبعاد متسجلة'],
  appraise: ['جدول الاستخراج مجرّب على دراستين', 'كل دراسة انقيّمت بأداتها', 'الخلافات بالتقييم انحلّت'],
  synth: ['كل نتيجة مربوطة بدراساتها', 'الجداول جاهزة للـ Results', 'في جواب واضح على السؤال'],
  write: ['كل الأقسام مكتوبة', 'واحد قرا الكل ووحّد الأسلوب', 'المراجع بنفس النمط']
};
export function GroupView({ st, set, steps, open, sync, acct, joinCode, replace }) {
  const members = membersOf(st);
  const [stage, setStage] = useState(Math.min(st.step || 0, steps.length - 1));
  const setM = (i, p) => set({ members: members.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const roles = teamRoles(teamOf(st));
  const joined = (sync && sync.group && sync.group.members) || [];
  const addRow = () => set({ members: [...members, { name: '', step: null, status: 0, role: '' }] });
  const checks = (st.checks || {})[steps[stage].id] || {};
  const list = CHECKS[steps[stage].id] || [];
  const T = st.type && REVIEW_TYPES[st.type];
  return (
    <div className="rg-group">
      <div className="rg-group-h">
        <h2>مجموعتنا</h2>
        {(T || members.length > 1) && <span>{[T && T.ar, members.length > 1 && `${members.length} طلاب`].filter(Boolean).join(' · ')}</span>}
      </div>
      <GroupShare st={st} sync={sync} acct={acct} joinCode={joinCode} replace={replace} />
      {members.length === 0 ? (
        <div className="rg-part">
          <div className="rg-lead">{joined.length ? 'لحظة، بنزّل أسماء اللي انضموا…' : 'ابعتوا رابط المجموعة لزملائكم: كل واحد بيدخل عليه بينضاف هون لحاله. زميلكم ما عنده حساب؟ زيدوه بإيدكم.'}</div>
          <button type="button" className="rg-mini" onClick={addRow}><Plus size={14} aria-hidden="true" /> زيد زميل بإيدك</button>
        </div>
      ) : (
        <>
          <div className="rg-mem-l">
            {members.map((x, i) => (
              <div key={i} className="rg-mem">
                <Av i={i} name={x.name} size={40} />
                <div className="rg-mem-t">
                  <input dir="auto" value={x.name} placeholder={`طالب ${i + 1}`} aria-label={`اسم الطالب ${i + 1}`} onChange={(e) => setM(i, { name: e.target.value })} />
                  <select value={x.step == null ? '' : x.step} aria-label={`شو شغلة ${x.name || `الطالب ${i + 1}`}؟`} onChange={(e) => setM(i, { step: e.target.value === '' ? null : Number(e.target.value) })}>
                    <option value="">{x.role ? x.role : 'شو شغلته؟'}</option>
                    {steps.map((s, k) => <option key={s.id} value={k}>{s.t}</option>)}
                  </select>
                  {x.role && <small>{x.role}</small>}
                </div>
                <button type="button" className={`rg-st s${x.status || 0}`} onClick={() => setM(i, { status: ((x.status || 0) + 1) % 3 })} aria-label={`الحالة: ${STATUS[x.status || 0]} — اضغط لتغيّرها`}>{STATUS[x.status || 0]}</button>
                {!joined.includes(String(x.name || '').trim()) && (
                  <button type="button" className="rg-ic rg-mem-x" aria-label={`شيل ${x.name || `الطالب ${i + 1}`}`} onClick={() => set({ members: members.filter((_, j) => j !== i) })}><X size={16} aria-hidden="true" /></button>
                )}
              </div>
            ))}
          </div>
          <button type="button" className="rg-mini" onClick={addRow}><Plus size={14} aria-hidden="true" /> زيد زميل بإيدك</button>
          {roles && <button type="button" className="rg-mini" onClick={() => set({ members: members.map((x, i) => (roles[i] ? { ...x, role: `${roles[i][0]} — ${roles[i][1]}`, step: x.step == null ? ROLE_STEP[i] : x.step } : x)) })}><Users size={14} aria-hidden="true" /> اقترح توزيع الأدوار</button>}
        </>
      )}

      <div className="rg-h3">قبل ما تنتقلوا للخطوة الجاية</div>
      <div className="rg-stage" role="tablist" aria-label="المرحلة">
        {steps.map((s, k) => <button key={s.id} type="button" role="tab" aria-selected={k === stage} className={`${k === stage ? 'on' : ''}${s.done(st) ? ' done' : ''}`} onClick={() => setStage(k)}>{s.t}</button>)}
      </div>
      <div className="rg-checks col">
        {list.map((c, i) => (
          <label key={i}><input type="checkbox" checked={!!checks[i]} onChange={(e) => set({ checks: { ...(st.checks || {}), [steps[stage].id]: { ...checks, [i]: e.target.checked } } })} /> {c}</label>
        ))}
      </div>
      <button type="button" className="rg-mini" onClick={() => open(stage)}>افتح «{steps[stage].t}» <ArrowLeft size={14} aria-hidden="true" /></button>
      {!(sync && sync.group) && <div className="rg-dim">اللوحة محفوظة على هاد الجهاز لحد ما تشاركوا المشروع.</div>}
    </div>
  );
}

/* «قبل قديش»: minutes, hours or days */
export function ago(t) {
  if (!t) return '';
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'هلأ';
  if (m < 60) return `قبل ${m} د`;
  const h = Math.round(m / 60);
  if (h < 24) return `قبل ${h} س`;
  return `قبل ${Math.round(h / 24)} يوم`;
}

/* sharing the project: from an account, one student shares and gets a code; the others join with it */
function GroupShare({ st, sync, acct, joinCode, replace }) {
  const navigate = useNavigate();
  const [code, setCode] = useState(joinCode || '');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);
  const [leaving, setLeaving] = useState(false);
  if (!groupsAvailable) return null;
  const g = sync && sync.group;
  const mine = String(st.title || '').trim() || st.type;
  const ERR = { code: 'الكود مش صحيح — تأكد منه من زميلك.', full: 'المجموعة وصلت الحد (30 طالب).', slow: 'محاولات كتير — جرّب بعد شوي.', net: 'ما في نت — جرّب كمان مرة.', auth: 'لازم تدخل على حسابك أول.' };
  const run = async (what, fn) => { setBusy(what); setErr(''); try { await fn(); } catch (e) { setErr(ERR[e.code] || 'صار خطأ — جرّب كمان مرة.'); } finally { setBusy(''); } };

  if (!acct) {
    return (
      <div className="rg-share">
        <b>اشتغلوا كلكم على نفس المشروع</b>
        <span>كل واحد من جهازه، والتعديلات بتوصل للكل. بدها حساب على الموقع (مجاني).</span>
        {joinCode && <span>وصلك كود المجموعة <b dir="ltr">{joinCode}</b> — ادخل على حسابك وارجع لهون.</span>}
        <button type="button" className="rg-go" onClick={() => navigate('/account', { state: { back: `/grad-project${joinCode ? `?join=${joinCode}` : ''}` } })}>ادخل أو اعمل حساب</button>
      </div>
    );
  }
  if (g) {
    const url = inviteUrl(g.code);
    const share = async () => {
      const text = `انضم لمشروع تخرجنا على PharmaDuck: ${url}\nالكود: ${g.code}`;
      if (navigator.share) { try { await navigator.share({ title: 'مشروع التخرج', text }); return; } catch (e) { /* closed */ } }
      try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch (e) { /* no clipboard */ }
    };
    return (
      <div className="rg-share on">
        <div className="rg-share-top">
          <span className={`rg-dot ${sync.state}`} aria-hidden="true" />
          <span>{sync.state === 'offline' ? 'ما في اتصال — بتنحفظ التعديلات وبتوصل لما يرجع النت' : sync.state === 'syncing' ? 'بحدّث…' : `مشترك · ${g.by ? `آخر تعديل: ${g.by} ${ago(g.at)}` : 'كل التعديلات بتوصل للكل'}`}</span>
          <button type="button" className="rg-ic" aria-label="حدّث هلأ" onClick={sync.refresh}>{sync.state === 'offline' ? <CloudOff size={16} aria-hidden="true" /> : <RefreshCw size={16} aria-hidden="true" />}</button>
        </div>
        <div className="rg-code"><span>كود المجموعة</span><b dir="ltr">{g.code}</b></div>
        <div className="rg-btns">
          <button type="button" className="rg-go" onClick={share}>{copied ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />} {copied ? 'انتسخ' : 'ابعت الرابط للمجموعة'}</button>
          <a className="rg-ghost" href={`https://wa.me/?text=${encodeURIComponent(`انضم لمشروع تخرجنا على PharmaDuck: ${url}`)}`} target="_blank" rel="noreferrer">واتساب</a>
        </div>
        <div className="rg-joined">انضموا ({(g.members || []).length}): {(g.members || []).map((n, i) => <span key={i}><Av i={i} name={n} size={22} />{n}</span>)}</div>
        {!leaving
          ? <button type="button" className="rg-mini" onClick={() => setLeaving(true)}><LogOut size={14} aria-hidden="true" /> اطلع من المجموعة</button>
          : <span className="rg-confirm">المشروع بيضل عندك على هالجهاز، بس تعديلاتك ما بتوصلهم. متأكد؟ <button type="button" className="rg-mini bad" onClick={async () => { await leaveGroup(); sync.unlink(); setLeaving(false); }}>آه</button><button type="button" className="rg-mini" onClick={() => setLeaving(false)}>لأ</button></span>}
      </div>
    );
  }
  return (
    <div className="rg-share">
      <b>اشتغلوا كلكم على نفس المشروع</b>
      <span>واحد بيشارك المشروع وبيبعت الكود، والباقي بينضموا فيه. كل التعديلات بتوصل للكل.</span>
      <div className="rg-share-2">
        <button type="button" className="rg-go" disabled={!!busy || !mine} onClick={() => run('create', async () => { const r = await createGroup(st); sync.linkTo({ id: r.id, code: r.code, ver: r.ver, members: r.members, by: r.by, at: r.at }); })}>{busy === 'create' ? <Loader2 size={16} className="rg-spin" aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />} شارك مشروعي</button>
        {!mine && <small>اكتب عنوان بحثك أول (بخطوة «بحثك»).</small>}
      </div>
      <div className="rg-or">أو انضم لمشروع زميلك</div>
      <form className="rg-join" onSubmit={(e) => { e.preventDefault(); if (code.trim()) run('join', async () => { const r = await joinGroup(code); replace(r.data); sync.linkTo({ id: r.id, code: r.code, ver: r.ver, members: r.members, by: r.by, at: r.at }); }); }}>
        <input dir="ltr" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="كود المجموعة" aria-label="كود المجموعة" maxLength={12} />
        <button type="submit" className="rg-go" disabled={!!busy || !code.trim()}>{busy === 'join' ? <Loader2 size={16} className="rg-spin" aria-hidden="true" /> : null} انضم</button>
      </form>
      {mine && <small className="rg-dim">لما تنضم، مشروع المجموعة بيحل محل اللي على هالجهاز.</small>}
      {err && <div className="rg-status warn">{err}</div>}
    </div>
  );
}

/* «ملف المشروع» (2026-12-04): what the project has so far, item by item. Each row says whether it is ready and opens
   the question where it is written; the bottom downloads the file for the supervisor (the same Markdown as before). */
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
  const rows = [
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
      <button type="button" className="rg-act-n" onClick={() => downloadText(projectFile(st), 'my-review-project.md')}><Download size={18} aria-hidden="true" /> نزّل ملف للمشرف</button>
      <div className="rg-dim">الملف فيه كل اللي فوق، مع جمل البحث لكل قاعدة بيانات ومسودة الـ Methods.</div>
    </div>
  );
}
