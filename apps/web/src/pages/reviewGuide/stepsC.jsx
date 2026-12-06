/* «مساعد مشروع التخرج»: steps 7–9 (الاستخراج والجودة، التحليل، الكتابة والمناقشة) */
import React, { useState } from 'react';
import { Download, Plus, X, Shuffle, ChevronDown, FileCheck } from 'lucide-react';
import { REVIEW_TYPES, FRAMEWORKS, DESIGNS, TITLE_TAIL, methodOf, isExp } from '@/lib/reviewGuide/types.js';
import { TOOLS, tone } from '@/lib/reviewGuide/appraisal.js';
import { EXTRACT, extractionCsv, SYNTHESIS, methodsDraft, defenseQuestions, writingPlan, teamRoles, sections, objectivesOf, COVER_DEFAULT } from '@/lib/reviewGuide/writing.js';
import { prismaMath, teamTip, teamOf } from '@/lib/reviewGuide/checks.js';
import { buildSearch, DATABASES } from '@/lib/reviewGuide/search.js';
import { downloadText } from '@/lib/reviewGuide/prisma.js';
import { downloadDocx } from '@/lib/reviewGuide/lazy.js';
import { precheckFile } from '@/lib/reviewGuide/lazy.js';
import { conceptsFor, Fold } from './stepsB.jsx';
import { Feedback, Explain, Unsure, CopyBox, Parts, Part } from './ui.jsx';

const fwOf = (st) => { const T = REVIEW_TYPES[st.type || 'sr']; return T.fw.includes(st.fw) ? st.fw : T.fw[0]; };
const designsOf = (st) => (st.type === 'ur' ? ['sr'] : FRAMEWORKS[fwOf(st)].designs || ['any']);

/* ---------------- 7. الاستخراج وتقييم الجودة ---------------- */
export function StepAppraise({ st, set }) {
  const type = st.type || 'sr';
  const T = { ...REVIEW_TYPES[type], appraisal: methodOf(st).appraisal };
  const MO = methodOf(st);
  const cols = EXTRACT[type === 'ur' ? 'ur' : fwOf(st)] || EXTRACT.pico;
  const studies = st.studies || [];
  const setStudies = (x) => set({ studies: x });
  const designs = designsOf(st);
  const [name, setName] = useState('');
  const [design, setDesign] = useState(designs[0] === 'any' ? 'crosssec' : designs[0]);
  const [open, setOpen] = useState(null);
  const add = () => {
    const n = name.trim(); if (!n) return;
    const tool = methodOf(st).tool(design) || (DESIGNS[design] && DESIGNS[design].tool);
    setStudies(studies.concat({ id: Date.now(), name: n, design, tool, ans: [] }));
    setName(''); setOpen(studies.length);
  };
  const setAns = (i, k, v) => setStudies(studies.map((s, j) => (j === i ? { ...s, ans: Object.assign([], s.ans, { [k]: v }) } : s)));
  const overallOf = (s) => {
    const t = TOOLS[s.tool]; if (!t) return '—';
    if ((s.ans || []).filter(Boolean).length < t.items.length) return 'ناقص';
    return t.overall(s.ans, t.items);
  };
  const csv = () => {
    const rows = [['Study', 'Design', 'Tool', 'Items', 'Overall']].concat(studies.map((s) => [s.name, DESIGNS[s.design] ? DESIGNS[s.design].en : s.design, TOOLS[s.tool] ? TOOLS[s.tool].name : '', (s.ans || []).join(' | '), overallOf(s)]));
    downloadText('﻿' + rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'), 'quality-assessment.csv', 'text/csv;charset=utf-8');
  };
  return (
    <Parts>
      <Part q="جدول الاستخراج" lead="من كل دراسة مشمولة بتنقل نفس المعلومات لنفس الجدول، عشان تقدر تقارن. جرّبه على دراستين أو تلاتة أول، وعدّله إذا لزم.">
      <div className="rg-cols">{cols.map((c) => <span key={c} dir="ltr">{c}</span>)}</div>
      <div className="rg-btns"><button type="button" className="rg-go" onClick={() => downloadText(extractionCsv(cols), 'data-extraction-form.csv', 'text/csv;charset=utf-8')}><Download size={16} aria-hidden="true" /> نزّل جدول الاستخراج (Excel)</button></div>
      <Feedback items={[teamTip(teamOf(st) || 2, type, 'extract')].filter(Boolean)} />
      </Part>
      <Part q="أداة تقييم الجودة" lead="كل تصميم دراسة إله أداة بتسأل عن طريقة الدراسة وبتطلع حكم. الحكم ما بيعني تشيل الدراسة — بيعني تاخد نتائجها بحذر.">
      {T.appraisal === 'none' && <Feedback items={[{ lv: 'tip', t: 'المراجعة السردية ما بتحتاج تقييم جودة رسمي — بس اعتمد على مصادر موثوقة وحديثة.' }]} />}
      {T.appraisal === 'optional' && <Feedback items={[{ lv: 'tip', t: 'بالـ scoping تقييم الجودة اختياري (PRISMA-ScR بند ١٢). إذا مشرفك طالبه، كمّل تحت. وإذا لأ، اكتب بالـ methods إنه ما انعمل وليش.' }]} />}
      {(() => {
        // 2026-12-05: only the tools for this project's designs; the rest folded (was six cards for «any design»)
        const all = (designs.includes('any') ? ['rct', 'nrsi', 'cohort', 'xsec', 'qual', 'text'] : designs).filter((d) => DESIGNS[d].tool);
        const used = [...new Set(studies.map((x) => x.design))].filter((d) => DESIGNS[d] && DESIGNS[d].tool);
        const mine = designs.includes('any') ? used : all;
        const rest = all.filter((d) => !mine.includes(d));
        const card = (d) => {
          const main = MO.tool(d) || DESIGNS[d].tool;
          const t = TOOLS[main];
          if (!t) return null;
          const alts = [DESIGNS[d].tool].concat(DESIGNS[d].alt || []).filter((k) => k && k !== main && TOOLS[k]);
          return <div key={d} className="rg-tool"><b>{DESIGNS[d].ar}</b><span dir="ltr">{t.name}</span><small dir="ltr">{t.full}</small>{alts.length > 0 && <small>بديل: <span dir="ltr">{alts.map((a) => TOOLS[a].name).join('، ')}</span></small>}</div>;
        };
        return (
          <>
            {mine.length > 0 && <div className="rg-tools">{mine.map(card)}</div>}
            {!mine.length && <div className="rg-dim">الأداة بتنختار لحالها حسب تصميم كل دراسة بتزيدها بالسؤال الجاي.</div>}
            {rest.length > 0 && <Fold title={mine.length ? 'أدوات تصاميم ثانية' : 'كل الأدوات'} sub={`${rest.length} تصاميم`}><div className="rg-tools">{rest.map(card)}</div></Fold>}
          </>
        );
      })()}
      </Part>
      {T.appraisal !== 'none' && (
      <Part q="قيّم دراساتك" lead="زيد كل دراسة مشمولة مع تصميمها، والأداة بتفتحلك أسئلتها.">
      <div className="rg-add">
        <input dir="ltr" value={name} placeholder="e.g. Smith 2021" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} />
        <select value={design} onChange={(e) => setDesign(e.target.value)} aria-label="تصميم الدراسة">
          {Object.entries(DESIGNS).filter(([k]) => k !== 'any').map(([k, d]) => <option key={k} value={k}>{d.ar}</option>)}
        </select>
        <button type="button" className="rg-go" onClick={add} aria-label="أضف دراسة"><Plus size={16} aria-hidden="true" /></button>
      </div>
      {studies.map((s, i) => {
        const t = TOOLS[s.tool];
        const ov = overallOf(s);
        return (
          <div key={s.id} className="rg-study">
            <div className="rg-study-h">
              <button type="button" className="rg-study-t" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <b dir="ltr">{s.name}</b><small>{DESIGNS[s.design] ? DESIGNS[s.design].ar : ''}</small>
                <span className={`rg-j ${tone(ov, s.tool)}`} dir="ltr">{ov}</span><ChevronDown size={16} aria-hidden="true" />
              </button>
              <button type="button" className="rg-x" aria-label={`احذف ${s.name}`} onClick={() => setStudies(studies.filter((_, j) => j !== i))}><X size={16} aria-hidden="true" /></button>
            </div>
            {open === i && t && (
              <div className="rg-items">
                {DESIGNS[s.design] && [...new Set([s.tool, DESIGNS[s.design].tool].concat(DESIGNS[s.design].alt))].filter((k) => TOOLS[k]).length > 1 && (
                  <label className="rg-checks"><span>الأداة:</span>
                    <select value={s.tool} onChange={(e) => setStudies(studies.map((x, j) => (j === i ? { ...x, tool: e.target.value, ans: [] } : x)))}>
                      {[...new Set([s.tool, DESIGNS[s.design].tool].concat(DESIGNS[s.design].alt))].filter((k) => TOOLS[k]).map((k) => <option key={k} value={k}>{TOOLS[k].name}</option>)}
                    </select>
                  </label>
                )}
                {t.items.map((it, k) => (
                  <div key={k} className="rg-item">
                    <div dir="ltr" className="rg-item-en">{it.en}{it.crit ? ' ★' : ''}</div>
                    <div className="rg-dim">{it.ar}</div>
                    <div className="rg-opts row">
                      {(it.max === 2 ? ['★★', '★', '—'] : it.max === 1 ? ['★', '—'] : t.ans).map((a) => (
                        <button key={a} type="button" aria-pressed={s.ans && s.ans[k] === a} className={s.ans && s.ans[k] === a ? 'on' : ''} dir="ltr" onClick={() => setAns(i, k, a)}>{a}</button>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="rg-dim">طريقة الحكم: {t.rule}</div>
              </div>
            )}
          </div>
        );
      })}
      {studies.length > 0 && (
        <>
          <div className="rg-h3">ملخص الجودة</div>
          <div className="rg-table" dir="ltr">
            <table><thead><tr><th>Study</th><th>Tool</th><th>Overall</th></tr></thead>
              <tbody>{studies.map((s) => { const ov = overallOf(s); return <tr key={s.id}><td>{s.name}</td><td>{TOOLS[s.tool] ? TOOLS[s.tool].name : '—'}</td><td><span className={`rg-j ${tone(ov, s.tool)}`}>{ov}</span></td></tr>; })}</tbody>
            </table>
          </div>
          <div className="rg-btns"><button type="button" className="rg-ghost" onClick={csv}><Download size={16} aria-hidden="true" /> نزّل الجدول (Excel)</button></div>
          <Feedback items={appraisalFeedback(studies, overallOf, T)} />
        </>
      )}
      </Part>
      )}
    </Parts>
  );
}
function appraisalFeedback(studies, overallOf, T) {
  const out = [];
  const pending = studies.filter((s) => overallOf(s) === 'ناقص').length;
  if (pending) out.push({ lv: 'tip', t: `${pending} دراسة لسا تقييمها ناقص.` });
  const bad = studies.filter((s) => /^(High|Serious|Critical|Poor|Critically|Low \()/.test(overallOf(s)) && !(s.tool === 'amstar2' && overallOf(s) === 'High')).length;
  const rated = studies.filter((s) => overallOf(s) !== 'ناقص').length;
  if (rated && bad / rated >= 0.5) out.push({ lv: 'warn', t: 'نص الدراسات أو أكثر جودتها ضعيفة. ما بتستبعدها، بس استنتاجك لازم يكون حذر، واذكر هاد بالنقاش.' });
  if (T.appraisal === 'required' && rated && T.reviewers > 1) out.push({ lv: 'tip', t: 'اذكر بالـ methods إنه شخصين قيّموا كل دراسة لحالهم، والخلاف انحلّ بالنقاش.' });
  return out;
}

/* ---------------- 8. التحليل والتجميع ---------------- */
export function StepSynth({ st, set }) {
  const T = REVIEW_TYPES[st.type || 'sr'];
  const S = SYNTHESIS[methodOf(st).synth] || SYNTHESIS[T.synth];
  const done = st.synthDone || {};
  const m = prismaMath(st.prisma || {});
  const fb = [];
  if (methodOf(st).synth === 'meta' && m.included && m.included < 2) fb.push({ lv: 'bad', t: `عندك ${m.included} دراسة — التحليل التلوي بيحتاج دراستين على الأقل بنفس المقارنة. ارجع لتجميع سردي.` });
  if (methodOf(st).synth === 'meta' && m.included >= 2 && m.included < 10) fb.push({ lv: 'tip', t: `${m.included} دراسات: تحليل تلوي ممكن، بس funnel plot (انحياز النشر) بيحتاج ١٠ أو أكثر.` });
  const n = S.steps.filter((_, i) => done[i]).length;
  if (n === S.steps.length) fb.push({ lv: 'ok', t: 'خلصت كل خطوات التحليل. جاهز للكتابة.' });
  return (
    <Parts>
      <Part q="خطوات التحليل" lead={<>{S.lead || 'هون بتحوّل جدول الاستخراج لجواب على سؤالك.'} طريقتكم: <b>{S.ar}</b>. علّم كل خطوة لما تخلصها.</>}>
        <div className="rg-steps">
          {S.steps.map((x, i) => (
            <label key={i} className={done[i] ? 'on' : ''}><input type="checkbox" checked={!!done[i]} onChange={(e) => set({ synthDone: { ...done, [i]: e.target.checked } })} /><span>{x}</span></label>
          ))}
        </div>
        <Feedback items={fb} />
      </Part>
      <Part q="انتبه من هدول" lead="أخطاء بتتكرر بالتحليل وبيلقطها المشرفين.">
        <ul className="rg-mistakes">{S.mistakes.map((x, i) => <li key={i}>{x}</li>)}</ul>
        {!S.lead && <Unsure label="شو هو GRADE؟">طريقة لحكم قوة الدليل لكل نتيجة: High / Moderate / Low / Very low. بتبلش من نوع الدراسات (RCTs عالي، الرصدية منخفض) وبتنزل إذا في انحياز، تباين، عدم دقة، عدم مباشرة، أو انحياز نشر. بتنعرض بجدول «Summary of findings».</Unsure>}
      </Part>
    </Parts>
  );
}

/* ---------------- 8. الكتابة والمناقشة ----------------
   Made simple: first the order to write in (and who writes what), then one card per section with what goes in it,
   sentence starters, a length to aim for, and a draft built from the student's own answers where the tool has them. */
export function StepWrite({ st, set }) {
  const type = st.type || 'sr';
  const m = prismaMath(st.prisma || {});
  const list = sections(st, m);
  const plan = writingPlan(st);
  const roles = teamRoles(teamOf(st), type);
  const done = st.writeDone || {};
  const [open, setOpen] = useState(null);
  const qs = defenseQuestions(type, st);
  const [q, setQ] = useState(null);
  const [show, setShow] = useState(false);
  const doneN = list.filter((x) => done[x.h]).length;
  const restore = (file) => {
    const r = new FileReader();
    r.onload = () => { try { const j = JSON.parse(r.result); if (j && j.v === 1) set(j, true); } catch (e) { /* not our file */ } };
    r.readAsText(file);
  };
  return (
    <Parts>
      <Part q="بأي ترتيب بنكتب؟" lead="ما تتركوا الكتابة للآخر: كل قسم بينكتب أول ما يخلص شغله.">
        <PlanList plan={plan} />
        {roles && (
          <>
            <div className="rg-h3">مين بيكتب شو؟</div>
            <div className="rg-roles">{roles.map(([a, b], i) => <div key={i}><b>طالب {i + 1}: {a}</b><span>{b}</span></div>)}</div>
            <div className="rg-dim">الأحسن واحد بالآخر يقرا كل شي ويوحّد الأسلوب، عشان المشروع ما يبيّن مكتوب بخمس أيادي.</div>
          </>
        )}
      </Part>
      <Part q={`أقسام المشروع (${doneN}/${list.length})`} lead="افتح أي قسم: شو بينكتب فيه، جمل تبدأ فيها، ومسودة من أرقامكم. علّمه لما يخلص.">
        <div className="rg-outline">
          {list.map((x, i) => (
            <div key={x.h} className={`rg-ol${done[x.h] ? ' done' : ''}`}>
              <div className="rg-ol-h">
                <input type="checkbox" aria-label={`خلصت ${x.h}`} checked={!!done[x.h]} onChange={(e) => set({ writeDone: { ...done, [x.h]: e.target.checked } })} />
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                  <b dir="ltr">{x.h}</b><small>{x.target}{x.draft ? ' · فيه مسودة' : ''}</small><ChevronDown size={16} aria-hidden="true" />
                </button>
              </div>
              {open === i && (
                <div className="rg-ol-b">
                  <div className="rg-dim">شو بينكتب:</div>
                  <ul>{x.what.map((w, k) => <li key={k} dir="auto">{w}</li>)}</ul>
                  {x.starters.length > 0 && <><div className="rg-dim">جمل تبدأ فيها:</div><ul className="rg-starters" dir="ltr">{x.starters.map((w, k) => <li key={k}>{w}</li>)}</ul></>}
                  {x.draft && <><div className="rg-dim">مسودة من شغلكم (اللي بين [أقواس] ناقص — وأعيدوا صياغتها بأسلوبكم):</div><CopyBox text={x.draft} /></>}
                  {x.mistakes.length > 0 && <><div className="rg-dim">أخطاء بيلقطها المشرفين:</div><ul className="rg-mistakes">{x.mistakes.map((w, k) => <li key={k} dir="auto">{w}</li>)}</ul></>}
                </div>
              )}
            </div>
          ))}
        </div>
      </Part>
      <Part q="فحص قبل التسليم" lead="اختاروا ملف المشروع (Word أو PDF)، والأداة بتفحصه من الأغلاط اللي لقيناها بمشاريع الكلية السابقة. الملف ما بيطلع من جهازكم.">
        <PrecheckBox st={st} />
      </Part>
      <Part q="التحضير للمناقشة" lead="الأداة بتسألك سؤال متل اللجنة. جاوب بصوت عالي قبل ما تشوف التلميح.">
        <div className="rg-btns">
          <button type="button" className="rg-go" onClick={() => { setQ(Math.floor(Math.random() * qs.length)); setShow(false); }}><Shuffle size={16} aria-hidden="true" /> اسألني سؤال</button>
        </div>
        {q != null && (
          <div className="rg-defq">
            <b>{qs[q][0]}</b>
            {!show ? <button type="button" className="rg-mini" onClick={() => setShow(true)}>شوف التلميح</button> : <p>{qs[q][1]}</p>}
          </div>
        )}
        <Unsure label={`كل الأسئلة (${qs.length})`}><ol>{qs.map(([a, b], i) => <li key={i}><b>{a}</b><br /><span className="rg-dim">{b}</span></li>)}</ol></Unsure>
      </Part>
      <Part q="ملف مشروعي" lead="ملف Word بقالب الكلية: الغلاف، الإقرار، الصفحات الأولى، والفصول بترقيمها، ومعبّى فيه كل اللي عملتوه بالأداة. الباقي [بين قوسين] بتكتبوه.">
        <div className="rg-btns">
          <button type="button" className="rg-go" onClick={() => downloadDocx(projectFile(st), 'graduation-project.docx')}><Download size={16} aria-hidden="true" /> نزّل ملف Word للمشرف</button>
          <button type="button" className="rg-ghost" onClick={() => downloadText(JSON.stringify(st), 'my-review-backup.json', 'application/json')}>نسخة احتياطية</button>
          <label className="rg-ghost rg-file">استرجع نسخة<input type="file" accept="application/json,.json" onChange={(e) => e.target.files[0] && restore(e.target.files[0])} /></label>
        </div>
        <div className="rg-dim">شغلكم محفوظ على هاد الجهاز بس — النسخة الاحتياطية بتنقله لجهاز تاني.</div>
      </Part>
    </Parts>
  );
}


/* «فحص قبل التسليم»: the project's Word file, read on this device only (precheck.js). Used in the writing step and,
   for anyone who did not use the steps, from the map's «مخلص البحث؟» (2026-12-05, owner). */
export function PrecheckBox({ st }) {
  const [chk, setChk] = useState(null);
  const runCheck = (file) => {
    if (!file) return;
    setChk({ busy: true, name: file.name });
    precheckFile(file, st).then((r) => setChk({ name: file.name, ...r }), (e) => setChk({ name: file.name, err: e && e.message === 'pdf-empty' ? 'scan' : true }));
  };
  return (
    <>
      <div className="rg-btns">
        <label className="rg-go rg-file"><FileCheck size={16} aria-hidden="true" /> {chk && !chk.busy ? 'افحص ملف تاني' : 'اختار الملف (Word أو PDF)'}<input type="file" accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => { runCheck(e.target.files[0]); e.target.value = ''; }} /></label>
      </div>
      {chk && chk.busy && <div className="rg-dim">بقرا الملف… (الـ PDF بياخد ثواني)</div>}
      {chk && chk.err && <Feedback items={[{ lv: 'bad', t: chk.err === 'scan' ? `«${chk.name}» PDF مصوّر (صور مش نص)، فما بقدر أقراه. ابعتوا ملف الـ Word.` : `ما قدرت أقرا «${chk.name}». الفحص بيقرا Word (.docx) وPDF. إذا عندكم .doc، افتحوه بـ Word واحفظوه .docx.` }]} />}
      {chk && chk.items && (
        <>
          <div className="rg-calc"><bdi dir="ltr">{chk.name}</bdi>: <b>{chk.stats.words.toLocaleString('en')}</b> كلمة · <b>{chk.stats.refs}</b> مرجع</div>
          {(() => {
            // 2026-12-05 (owner): say it plainly when nothing was found, and how many problems when something was
            const n = chk.items.filter((x) => x.lv === 'bad' || x.lv === 'warn').length;
            return n
              ? <div className="rg-verdict bad"><b>لقيت {n === 1 ? 'مشكلة وحدة' : n === 2 ? 'مشكلتين' : `${n} مشاكل`}</b><span>صلّحوها وافحصوا مرة تانية.</span></div>
              : <div className="rg-verdict ok"><b>✓ ما لقيت أغلاط</b><span>من اللي بفحصه ما في إشي. اقروه مرة أخيرة كأنكم المشرف.</span></div>;
          })()}
          <Feedback items={chk.items.filter((x) => x.lv !== 'ok')} max={40} />
        </>
      )}
      {!chk && <Unsure label="شو بيفحص؟"><ul><li>نفس الـ DOI لأكثر من مرجع، وروابط Google بدل مراجع</li><li>توثيق مخلوط (أرقام واسم وسنة)، ومراجع ما انذكرت بالنص</li><li>أقسام أو جداول من مشروع تاني</li><li>خاتمة بتحكي عن نتائج وما في Results</li><li>«significant» بدون p-value، و«will be» بالـ Methods</li><li>أرقام عناوين مكررة، وإقرار أو ملخص عربي أو فهرس ناقص</li><li>إحالات Word المكسورة (Error! Reference…) ونص قالب ما تعبّى</li><li>أرقام الأشكال والجداول، واختصارات ما انشرحت</li><li>سنين المراجع، واستشهادات ما إلها مرجع</li><li>p = 0.000، وموافقة الأخلاقيات، وPRISMA وقواعد البيانات للمراجعات</li><li>Limitations، طول الـ Abstract والـ Keywords، وعناوين فاضية</li><li>جمل مكررة، أغلاط إملائية، و«don't» والمسافة بين الرقم والوحدة</li></ul></Unsure>}
    </>
  );
}

/* everything in one Markdown file, for the supervisor */
/* the writing order as short numbered rows (when · what); the full sentence opens on tap (2026-12-04: was 6 paragraphs) */
function PlanList({ plan }) {
  const [open, setOpen] = useState(-1);
  return (
    <ol className="rg-plan">
      {plan.map((p, i) => (
        <li key={i} className={open === i ? 'on' : ''}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span className="rg-plan-n">{i + 1}</span>
            <span className="rg-plan-t"><small>{p.when}</small><b dir="rtl">{p.w}</b></span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          {open === i && <p dir="rtl">{p.what}</p>}
        </li>
      ))}
    </ol>
  );
}

export function projectFile(st) {
  /* 2026-12-05 (owner): the Word file follows the faculty's template, read from its past projects: the cover
     («Submitted to Graduation Projects Unit…»), إقرار and Declaration, the front pages, then the chapters with
     1.1 Overview, 1.2 Justification and 1.3 Objectives. What the tool knows is filled in; the rest is [[to write]].
     Lines starting with «::» are layout marks for docx.js (centre, page break, Arabic paragraph…). */
  const type = st.type || 'sr';
  const T = REVIEW_TYPES[type];
  const exp = isExp(type);
  const proto = exp && !!st.protocolOnly;
  const fwId = fwOf(st);
  const fw = FRAMEWORKS[fwId];
  const v = (st.q && st.q[fwId]) || {};
  const crit = st.crit || {};
  const m = prismaMath(st.prisma || {});
  const active = conceptsFor(st).filter((c) => c.on);
  const f = (st.search && st.search.filters) || {};
  const c = { ...COVER_DEFAULT, ...Object.fromEntries(Object.entries(st.cover || {}).filter(([, x]) => String(x || '').trim())) };
  const title = String(st.title || '').trim() || fw.title(v, TITLE_TAIL[type]);
  const names = String((st.cover || {}).names || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const dl = st.deadline ? new Date(st.deadline) : new Date();
  const year = dl.getMonth() >= 8 ? `${dl.getFullYear()}/${dl.getFullYear() + 1}` : `${dl.getFullYear() - 1}/${dl.getFullYear()}`;
  const ob = objectivesOf(st);
  const W = (x) => `[[${x}]]`;
  const L = [];
  // the cover
  L.push(`::center **${c.uni}**`, `::center ${c.faculty}`, `::center ${c.dept}`, '::space', '::space', `::big ${title}`, '::space',
    '::center Submitted to Graduation Projects Unit as Partial Fulfillment of the Requirements for the B. Pharm. Degree', '::space',
    '::center **Prepared by:**', ...(names.length ? names.map((n) => `::center ${n}`) : [`::center ${W('Student names (أسماء الطلاب: بخطوة «بحثك» ← معلومات الغلاف)')}`]), '::space',
    '::center **Supervised by:**', `::center ${String(st.supervisor || '').trim() || W('Supervisor')}`, '::space', `::center ${year}`, '::pb');
  // إقرار and Declaration
  const uniAr = /palestine/i.test(c.uni) ? 'جامعة فلسطين' : 'الجامعة';
  L.push('::rtlh إقرار', '::rtl نحن الموقعين أدناه، مقدمي المشروع المعنون:', `::center ${title}`,
    `::rtl نقرّ بأن هذا العمل من إنتاجنا، باستثناء ما أُشير إليه بالمراجع، وأنه لم يُقدَّم لنيل أي درجة علمية في أي مؤسسة أخرى، وننقل حقوق نشره إلى ${uniAr} للأغراض العلمية.`,
    '::space', '# Declaration', 'We certify that the work presented in this project is our own, except where otherwise acknowledged through references, and has not been submitted elsewhere for any other degree or qualification.', '::pb');
  // front pages
  L.push('# Dedication', W('Dedication (إهداء)'), '::pb', '# Acknowledgements', W('Acknowledgements'), '::pb', '# Table of Contents', '::toc', '::pb',
    '# List of Tables', W('Table number, title and page'), '# List of Figures', W('Figure number, title and page'), '# List of Abbreviations', W('Abbreviation and its meaning, in alphabetical order'), '::pb');
  L.push('# Abstract', `**Background:** ${W('2–3 sentences')}`, `**Objective:** ${ob.gen}`, `**Methods:** ${W(exp ? 'model, treatment, assays, analysis' : 'databases, dates, criteria, appraisal, synthesis')}`,
    proto ? `**Expected outcomes:** ${W('what is expected')}` : `**Results:** ${W('main results with numbers')}`, `**Conclusion:** ${W('one or two sentences')}`, `**Keywords:** ${W('4–6 keywords')}`, '::pb',
    '::rtlh الملخص', `::rtl ${W('نفس أقسام الملخص الإنجليزي: المقدمة، الهدف، الطريقة، النتائج، الاستنتاج، الكلمات المفتاحية')}`, '::pb');
  // Chapter 1, as in every project of the faculty
  L.push('# Chapter 1: Introduction', '## 1.1 Overview', W('The problem and its size, with numbers (WHO, recent studies)'), '## 1.2 Justification', W('Why this project is needed — globally and locally (Palestine, Gaza)'),
    '## 1.3 Objectives', '### 1.3.1 General objective', ob.gen, '### 1.3.2 Specific objectives', ...ob.spec.map((x, i) => `${i + 1}. ${x}`));
  if (!exp) L.push(`**Review question (${fw.name}):** ${fw.q(v)}`);
  L.push('::pb');
  const search = () => {
    const out = [];
    Object.entries(DATABASES).forEach(([k, d]) => { const q = buildSearch(k, active, f); if (q) out.push(`**${d.name}**`, '```', q, '```'); });
    if (st.searchDate) out.push(`Date of search: ${st.searchDate}`);
    return out;
  };
  const refs = ['# References', W('One style throughout (Vancouver or APA). Use Zotero; check every DOI.')];
  if (exp) {
    const lit = type === 'lab'
      ? ['2.1 Normal tissue structure', '2.2 Pathogenesis', '2.3 Prevalence', '2.4 Risk factors, diagnosis and treatment', '2.5 The cell line', '2.6 The treatment: source, chemistry and mechanism', '2.7 Previous studies']
      : ['2.1 Normal physiology', '2.2 Pathophysiology', '2.3 Prevalence', '2.4 Risk factors, complications and current treatment', '2.5 The treatment: source, chemistry and mechanism', '2.6 The animal model', '2.7 Previous studies'];
    L.push('# Chapter 2: Literature Review');
    lit.forEach((h) => { L.push(`## ${h}`); if (/Prevalence/.test(h)) L.push('### 2.3.1 Globally', W('…'), '### 2.3.2 Locally', W('Palestine / Gaza')); else L.push(W('…')); });
    L.push('::pb', '# Chapter 3: Materials and Methods');
    if (type === 'lab') L.push('## 3.1 Materials', '### 3.1.1 Equipment and devices', '| Apparatus | Manufacturer |', '|---|---|', `| ${W('…')} | ${W('…')} |`, '### 3.1.2 Chemicals and reagents', '| Reagent | Supplier |', '|---|---|', `| ${W('…')} | ${W('…')} |`, '### 3.1.3 Disposables', W('…'), '### 3.1.4 Cell lines', `${String(v.M || '').trim() || W('cell line and source')}`);
    L.push(`## ${type === 'lab' ? '3.2' : '3.1'} Methods${proto ? ' (protocol)' : ''}`, ...methodsDraft(st).split('\n\n'));
    if (!proto) {
      L.push('::pb', '# Chapter 4: Results', ...ob.spec.map((x, i) => `## 4.${i + 1} ${x.replace(/^To (determine|measure|evaluate|assess) /, '').replace(/\.$/, '').replace(/^\w/, (ch) => ch.toUpperCase())}`).flatMap((h) => [h, W('Text, then the figure or table with its legend (n, mean ± SEM)')]));
      L.push('::pb', '# Chapter 5: Discussion', W('Main finding, comparison with previous studies, possible mechanism, limitations'), '::pb', '# Chapter 6: Conclusion and Recommendations', '## 6.1 Conclusion', W('One point per specific objective'), '## 6.2 Recommendations', W('…'));
    } else {
      L.push('::pb', '# Chapter 4: Conclusion and Recommendations', '## 4.1 Expected outcomes', W('It is expected that… (no results: the experimental part has not been conducted)'), '## 4.2 Recommendations', W('Conduct the experiment when possible; further studies'));
    }
    L.push('::pb', ...refs, '::pb', '# Appendix', W(type === 'lab' ? 'Photos of equipment; raw readings' : 'Animal record tables; ethics approval'));
    const sq = search();
    if (sq.length) L.push('## Literature search strategy', ...sq);
    return L.join('\n');
  }
  if (type === 'nr') {
    L.push('# Chapter 2: Methods', ...methodsDraft(st).split('\n\n'), '::pb', '# Chapter 3: Literature Review');
    const aims = String(v.A || '').split(/\s*(?:,|;)\s*/).filter((x) => x.trim());
    (aims.length ? aims : ['Theme 1', 'Theme 2']).forEach((a, i) => L.push(`## 3.${i + 1} ${a.replace(/^\w/, (ch) => ch.toUpperCase())}`, W('…')));
    L.push('::pb', '# Chapter 4: Discussion', W('…'), '::pb', '# Chapter 5: Conclusion and Recommendations', W('…'), '::pb', ...refs);
    const sq = search();
    if (sq.length) L.push('::pb', '# Appendix: Search strategy', ...sq);
    return L.join('\n');
  }
  // systematic, scoping and the other reviews
  L.push('# Chapter 2: Methods', `**Review type:** ${T.en}${methodOf(st).en ? ` — ${methodOf(st).en}` : ''} (reported according to ${T.guide})`);
  if (st.regId) L.push(`**Registration:** ${T.reg} ${st.regId}`);
  L.push('## Eligibility criteria', '**Inclusion**', ...(crit.inc || []).map((x) => `- ${x}`), '**Exclusion**', ...(crit.exc || []).map((x) => `- ${x}`));
  if (crit.from || crit.to) L.push(`Years: ${crit.from || 'inception'}–${crit.to || 'present'}${crit.why ? ` (${crit.why})` : ''}`);
  L.push('## Methods (draft)', ...methodsDraft(st).split('\n\n'), '::pb', '# Chapter 3: Results', '## 3.1 Study selection');
  if (m.identified) {
    m.dbs.forEach((d) => L.push(`- ${DATABASES[d.name] ? DATABASES[d.name].name : d.name}: ${d.n}`));
    L.push(`- Records identified: ${m.identified}`, `- Duplicates removed: ${Number((st.prisma || {}).dup) || 0}`, `- Records screened: ${m.screened}`, `- Excluded on title/abstract: ${Number((st.prisma || {}).exTA) || 0}`, `- Full texts assessed: ${m.assessed}`);
    m.reasons.forEach((r) => L.push(`  - Excluded — ${r.why}: ${r.n}`));
    L.push(`- **Included: ${m.included}**`, W('Figure 1: PRISMA flow diagram (download it from the tool)'));
  } else L.push(W('Numbers from the search and screening, and the PRISMA flow diagram (Figure 1)'));
  L.push('## 3.2 Characteristics of the included studies', W('Table 1'));
  const studies = st.studies || [];
  if (studies.length) {
    L.push('## 3.3 Quality assessment', '| Study | Tool | Overall |', '|---|---|---|');
    studies.forEach((s) => { const t = TOOLS[s.tool]; const done = t && (s.ans || []).filter(Boolean).length >= t.items.length; L.push(`| ${s.name} | ${t ? t.name : '—'} | ${done ? t.overall(s.ans, t.items) : 'incomplete'} |`); });
  }
  L.push(`## 3.${studies.length ? 4 : 3} Findings`, W('One section per review question or outcome'), '::pb', '# Chapter 4: Discussion', '## 4.1 Summary of the main findings', W('…'), '## 4.2 Comparison with previous reviews', W('…'), '## 4.3 Strengths and limitations', W('…'), '## 4.4 Implications for practice and research', W('…'),
    '::pb', '# Chapter 5: Conclusion and Recommendations', W('…'), '::pb', ...refs, '::pb', '# Appendix: Search strategy', ...search());
  return L.join('\n');
}
