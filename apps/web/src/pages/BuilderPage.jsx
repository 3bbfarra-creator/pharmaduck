import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { Upload, Trash2, ChevronUp, ChevronDown, Wand2, Check, AlertTriangle, CircleAlert, Wrench, Plus, BookMarked, Save, Send, Eye, FilePlus2, ShieldCheck, ShieldAlert, ShieldQuestion, ExternalLink, Sparkles, ListChecks, Clapperboard, X, Gamepad2, Atom, RotateCcw } from 'lucide-react';
import { useTw, TwIcon } from '@/lib/tweaks';
import { readFile, pagesText } from '@/lib/builder/read';
import { RULES, buildSections, genQuestions, parsePast, checkChallenge, autoFix, canPublish, autoIcon, slugOf, GROUPS, hash, norm } from '@/lib/builder/rules';
import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { listChallenges, getChallenge, saveChallenge, publishChallenge, discardChallenge } from '@/lib/devchal';
import CustomChallenge from '@/components/CustomChallenge';
import { checkAnswers } from '@/lib/builder/evidence';
import { buildFull, todoOf } from '@/lib/builder/full';
import { learn } from '@/lib/builder/arabic';
import { tplName } from '@/lib/builder/scenes';
import { allGames, MOL3D } from '@/lib/builder/games';
import { molsFor, molName } from '@/lib/builder/mols';

/* «ابني تحدي» (owner, 2026-12-13): the developers' builder. The site follows its own rules (lib/builder/rules.js,
   shown in the «قوانين الموقع» tab) to turn slides and past exams into a challenge in the shared format, checks it, fixes
   what it can by itself, and shows it exactly as students will see it. The developer only gives what a rule can't:
   the Arabic titles and one «الفكرة» line per section, answers to past questions without a marked answer, and taste.
   Saved as a draft on the server (workers/transfer/src/devchal.js); the owner publishes. The work in progress is also
   kept on this device (pd_builder_cache) so nothing is lost if the page closes. Styles: .pd-bd-* in index.css. */

const EMPTY = () => ({ slug: '', title: '', en: '', grp: 'y34', icon: '📘', sub: '', chapters: [], sections: [], questions: [], past: [] });
const CACHE = 'pd_builder_cache';
const STEPS = [['todo', 'اللي عليك'], ['info', 'المعلومات'], ['files', 'الملفات'], ['secs', 'الأقسام'], ['qs', 'الأسئلة'], ['games', 'الألعاب'], ['check', 'الفحص'], ['view', 'المعاينة'], ['rules', 'قوانين الموقع']];
const KIND = { terms: 'مصطلحات', steps: 'خطوات', vs: 'مقارنة', key: '🔑 مهم', chips: 'شارات', flow: 'تسلسل', pts: 'نقاط' };
const ERR = { empty: 'ما لقيت محتوى بالسلايدات. تأكد إنها مش فاضية أو صور بدون كلام.', ocr: 'ما قدرت أقرا الصورة. تأكد من النت (قارئ الصور بيتحمّل أول مرة) وإنها واضحة.', dev: 'هالحساب مش من المطورين.', admin: 'النشر لصاحب الموقع بس.', big: 'التحدي كبير كثير (أكثر من 1.8 MB).', bad: 'في معلومة ناقصة (الاسم الإنجليزي؟).', type: 'نوع الملف مش مدعوم: PowerPoint أو Word أو PDF أو نص.', net: 'ما زبط، تأكد من النت وجرّب كمان مرة.' };
const errText = (e) => ERR[(e && (e.code || e.message)) || 'net'] || ERR.net;

// one block as editable lines: terms «Term | meaning», vs «a | b | c» (first line = the header), steps/pts/chips/flow one per line
const toLines = (b) => (b.k === 'terms' ? b.i.map((r) => r.join(' | ')) : b.k === 'vs' ? [b.th, ...b.rows].map((r) => r.join(' | ')) : b.k === 'steps' ? b.i.map((r) => r[0]) : b.k === 'key' ? [b.b] : b.i).join('\n');
function fromLines(b, text) {
  const L = text.split('\n').map((x) => x.trim()).filter(Boolean);
  const split = (x) => x.split('|').map((y) => y.trim());
  if (b.k === 'terms') return { ...b, i: L.map((x) => { const [t, ...d] = split(x); return [t, d.join(' | ')]; }) };
  if (b.k === 'vs') { const rows = L.map(split); return { ...b, th: rows[0] || [], rows: rows.slice(1) }; }
  if (b.k === 'steps') return { ...b, i: L.map((x) => [x, '']) };
  if (b.k === 'key') return { ...b, b: L.join(' ') };
  return { ...b, i: L };
}

export default function BuilderPage() {
  const { dev, admin } = useTw();
  const [step, setStep] = useState('info');
  // /dev/build?rules=1 (from «لوحة المطورين»): straight to «قوانين الموقع»
  const rulesOnly = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('rules') === '1';
  const [ch, setCh] = useState(() => { if (rulesOnly) return { ...EMPTY(), _rulesOnly: true }; try { return JSON.parse(localStorage.getItem(CACHE) || 'null') || null; } catch { return null; } });
  const [mine, setMine] = useState(null);
  const [msg, setMsg] = useState(null);   // [ok|bad, text]
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (ch && ch._rulesOnly) return; try { if (ch) localStorage.setItem(CACHE, JSON.stringify(ch)); else localStorage.removeItem(CACHE); } catch { /* full */ } }, [ch]);
  useEffect(() => { if (dev) listChallenges().then(setMine).catch(() => setMine({ live: [], draft: [] })); }, [dev]);
  const issues = useMemo(() => (ch ? checkChallenge(ch) : []), [ch]);
  if (!dev) return <Navigate to="/" replace />;
  const up = (p) => setCh((c) => ({ ...c, ...p }));
  /* every Arabic title a developer wrote over the site's suggestion teaches the dictionary (lib/builder/arabic.js) */
  const teach = async () => {
    const pairs = ch.sections.filter((s) => s.en && norm(s.h) && s.hAuto !== undefined && norm(s.h) !== norm(s.hAuto)).map((s) => [s.en, s.h]);
    if (!pairs.length) return;
    await learn(pairs).catch(() => {});
    setCh((c) => ({ ...c, sections: c.sections.map((s) => (pairs.some(([e]) => e === s.en) ? { ...s, hAuto: s.h, hSrc: 'learned' } : s)) }));
  };
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { await fn(); if (ok) setMsg(['ok', ok]); } catch (e) { setMsg(['bad', errText(e)]); } setBusy(false); };

  /* ---------- the list of challenges ---------- */
  if (!ch) {
    const open = (slug, draft) => run(async () => { const j = await getChallenge(slug, draft); setCh(j.ch); setStep('secs'); });
    return (
      <div className="pd-bd" dir="rtl">
        <Helmet><title>ابني تحدي | PharmaDuck</title></Helmet>
        <h1>ابني تحدي</h1>
        <p className="pd-bd-dim">الموقع بيقرا السلايدات والامتحانات السابقة، وبيبني منها الشرح والأسئلة والألعاب على قوانينه، وإنت بتراجع وبتكمّل.</p>
        <button type="button" className="pd-bd-go big" onClick={() => { setCh({ ...EMPTY(), _full: true }); setStep('full'); }}><Sparkles size={18} /> ابني التحدي كامل</button>
        <p className="pd-bd-dim">بتعطيه ملفات المادة والامتحانات، وهو بيبني كل إشي لحاله: الأقسام، العناوين العربية، الأسئلة، أسئلة الأدوية، المشاهد، واقتراح جواب للأسئلة السابقة. وبعدين بيعطيك قائمة باللي عليك تراجعه.</p>
        <button type="button" className="pd-bd-ghost" onClick={() => { setCh(EMPTY()); setStep('info'); }}><FilePlus2 size={16} /> تحدي جديد خطوة خطوة</button>
        {mine === null && <p className="pd-bd-dim">لحظة…</p>}
        {mine && (mine.draft || []).length > 0 && <><h2>مسودات</h2><ul className="pd-bd-list">{mine.draft.map((m) => <li key={'d' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {m.by}</small></span></button></li>)}</ul></>}
        {mine && (mine.live || []).length > 0 && <><h2>منشورة</h2><ul className="pd-bd-list">{mine.live.map((m) => <li key={'l' + m.slug}><button type="button" onClick={() => open(m.slug, false)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · /c/{m.slug}</small></span></button></li>)}</ul></>}
        <button type="button" className="pd-bd-ghost" onClick={() => setStep('rules') || setCh({ ...EMPTY(), _rulesOnly: true })}><BookMarked size={16} /> قوانين الموقع</button>
        {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
      </div>
    );
  }

  const errs = issues.filter((x) => x.lv === 'err').length;
  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>{(ch.title || 'تحدي جديد') + ' | ابني تحدي'}</title></Helmet>
      <div className="pd-bd-head">
        <button type="button" className="pd-bd-ghost" onClick={() => { if (ch._rulesOnly || window.confirm('ترجع لقائمة التحديات؟ الشغل محفوظ كمسودة بس إذا حفظته.')) setCh(null); }}>← التحديات</button>
        <b>{ch._rulesOnly ? 'قوانين الموقع' : ch.title || 'تحدي جديد'}</b>
      </div>
      {!ch._rulesOnly && step !== 'full' && (
        <nav className="pd-bd-steps">
          {STEPS.filter(([k]) => k !== 'todo' || ch._built).map(([k, l], i) => (
            <button key={k} type="button" className={step === k ? 'on' : ''} onClick={() => setStep(k)}>
              <span>{k === 'rules' ? <BookMarked size={14} /> : i + 1}</span>{l}{k === 'check' && errs ? <em>{errs}</em> : null}
            </button>
          ))}
        </nav>
      )}

      {step === 'full' && <Full start={ch} done={(c) => { setCh(c); setStep('todo'); }} />}
      {step === 'todo' && <Todo ch={ch} go={setStep} />}
      {step === 'info' && <Info ch={ch} up={up} />}
      {step === 'files' && <Files ch={ch} setCh={setCh} next={() => setStep('secs')} />}
      {step === 'secs' && <Sections ch={ch} setCh={setCh} />}
      {step === 'qs' && <Questions ch={ch} setCh={setCh} />}
      {step === 'games' && <Games ch={ch} setCh={setCh} go={setStep} />}
      {step === 'check' && <Check2 issues={issues} fix={() => setCh(autoFix(ch))} go={setStep} />}
      {step === 'view' && (ch.sections.length ? <div className="pd-bd-view"><CustomChallenge ch={ch} preview loadNotes={window.pdLoadNotes} /></div> : <p className="pd-bd-dim">لسا ما في أقسام. ارفع الملفات أول.</p>)}
      {(step === 'rules' || ch._rulesOnly) && <Rules />}

      {!ch._rulesOnly && step !== 'full' && (
        <div className="pd-bd-bar">
          <button type="button" className="pd-bd-go" disabled={busy || !ch.slug || !ch.title} onClick={() => run(async () => { await saveChallenge(ch); await teach(); }, 'انحفظت المسودة ✓ بيشوفها المطورين، وصاحب الموقع بينشرها.')}><Save size={16} /> احفظ مسودة</button>
          {admin && <button type="button" className="pd-bd-go pub" disabled={busy || !canPublish(issues)} title={canPublish(issues) ? '' : 'في أخطاء بالفحص لازم تتصلّح أول'}
            onClick={() => run(async () => { await saveChallenge(ch); await teach(); await publishChallenge(ch.slug); }, `انتشر ✓ بيبيّن بالتحديات وعلى /c/${ch.slug}`)}><Send size={16} /> انشر</button>}
          {ch.slug && <Link className="pd-bd-ghost" to={`/c/${ch.slug}?draft=1`} target="_blank"><Eye size={16} /> افتحه</Link>}
          {ch.slug && <button type="button" className="pd-bd-ghost" disabled={busy} onClick={() => { if (window.confirm('تحذف المسودة من السيرفر؟')) run(() => discardChallenge(ch.slug), 'انحذفت المسودة.'); }}><Trash2 size={15} /></button>}
          {msg && <span className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</span>}
        </div>
      )}
    </div>
  );
}

/* ---------- 1. info ---------- */
function Info({ ch, up }) {
  const [pick, setPick] = useState(false);
  return (
    <div className="pd-bd-card">
      <label className="pd-bd-f">اسم التحدي بالعربي<input value={ch.title} onChange={(e) => up({ title: e.target.value, ...(ch._iconTouched ? {} : { icon: autoIcon(e.target.value, ch.en) }) })} placeholder="مثلاً: علم المناعة" /></label>
      <label className="pd-bd-f">الاسم بالإنجليزي<input dir="ltr" value={ch.en} onChange={(e) => up({ en: e.target.value, slug: ch._slugTouched ? ch.slug : slugOf(e.target.value), ...(ch._iconTouched ? {} : { icon: autoIcon(ch.title, e.target.value) }) })} placeholder="Immunology" /></label>
      <label className="pd-bd-f">الرابط<span className="pd-bd-slug" dir="ltr">pharmaduck.com/c/<input value={ch.slug} onChange={(e) => up({ slug: slugOf(e.target.value), _slugTouched: true })} /></span></label>
      <label className="pd-bd-f">سطر تحت الاسم (اختياري)<input value={ch.sub} onChange={(e) => up({ sub: e.target.value })} placeholder="مثلاً: شرائح د. … + امتحانات 2024–2026" /></label>
      <div className="pd-bd-f"><span>السنة</span><div className="pd-bd-seg">{GROUPS.map(([k, l]) => <button key={k} type="button" className={ch.grp === k ? 'on' : ''} onClick={() => up({ grp: k })}>{l}</button>)}</div></div>
      <div className="pd-bd-f"><span>الأيقونة <small>(بتنختار لحالها من الاسم)</small></span>
        <button type="button" className="pd-bd-icon" onClick={() => setPick(!pick)}><TwIcon e={ch.icon} size={26} /> غيّر</button>
        {pick && <div className="pd-bd-icons">{ICON_CHOICES.map((e) => <button key={e} type="button" title={iconName(e)} className={e === ch.icon ? 'on' : ''} onClick={() => { up({ icon: e, _iconTouched: true }); setPick(false); }}><TwIcon e={e} size={20} /></button>)}</div>}
      </div>
    </div>
  );
}

/* ---------- «ابني التحدي كامل»: the form, then the whole build in one press (lib/builder/full.js) ---------- */
function Full({ start, done }) {
  const [f, setF] = useState({ title: start.title || '', en: start.en || '', grp: start.grp || 'y34', slides: [], exams: [], paste: '' });
  const [log, setLog] = useState([]);
  const [prog, setProg] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const say = (x) => setLog((l) => (/^عم ب/.test(x) && l.length && /^عم ب/.test(l[l.length - 1]) ? [...l.slice(0, -1), x] : [...l, x]));
  const pick = (k) => (e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) setF((x) => ({ ...x, [k]: [...x[k], ...files], ...(k === 'slides' && !x.en ? { en: files[0].name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim() } : {}) })); };
  const go = async () => {
    setBusy(true); setErr(''); setLog([]);
    try { done(await buildFull(f, say, setProg)); } catch (e) { setErr(errText(e)); }
    setBusy(false); setProg('');
  };
  const ok = f.title.trim() && f.en.trim() && f.slides.length;
  return (
    <div className="pd-bd-card">
      <h3><Sparkles size={17} /> ابني التحدي كامل</h3>
      <p className="pd-bd-dim">الموقع بيمشي على قوانينه وبيبني كل إشي، بدون AI. اللي ما بيقدر يتأكد منه بيطلعلك بقائمة «اللي عليك» بالآخر.</p>
      <label className="pd-bd-f">اسم المادة بالعربي<input value={f.title} disabled={busy} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="مثلاً: علم الأدوية" /></label>
      <label className="pd-bd-f">الاسم بالإنجليزي<input dir="ltr" value={f.en} disabled={busy} onChange={(e) => setF({ ...f, en: e.target.value })} placeholder="Pharmacology" /></label>
      <div className="pd-bd-f"><span>السنة</span><div className="pd-bd-seg">{GROUPS.map(([k, l]) => <button key={k} type="button" disabled={busy} className={f.grp === k ? 'on' : ''} onClick={() => setF({ ...f, grp: k })}>{l}</button>)}</div></div>
      <label className="pd-bd-drop"><Upload size={20} /> ملفات المادة (السلايدات){f.slides.length ? ` · ${f.slides.length}` : ''}<input type="file" multiple hidden accept=".pptx,.pdf,.docx,.txt,.md,image/*" disabled={busy} onChange={pick('slides')} /></label>
      {f.slides.length > 0 && <ul className="pd-bd-files">{f.slides.map((x, i) => <li key={i}>{x.name}<button type="button" className="pd-bd-ic" disabled={busy} aria-label="شيله" onClick={() => setF({ ...f, slides: f.slides.filter((_, j) => j !== i) })}><X size={14} /></button></li>)}</ul>}
      <label className="pd-bd-drop"><Upload size={20} /> ملفات الامتحانات السابقة (اختياري){f.exams.length ? ` · ${f.exams.length}` : ''}<input type="file" multiple hidden accept=".pdf,.docx,.txt,.md,image/*" disabled={busy} onChange={pick('exams')} /></label>
      {f.exams.length > 0 && <ul className="pd-bd-files">{f.exams.map((x, i) => <li key={i}>{x.name}<button type="button" className="pd-bd-ic" disabled={busy} aria-label="شيله" onClick={() => setF({ ...f, exams: f.exams.filter((_, j) => j !== i) })}><X size={14} /></button></li>)}</ul>}
      <textarea className="pd-bd-paste" dir="ltr" rows={3} value={f.paste} disabled={busy} onChange={(e) => setF({ ...f, paste: e.target.value })} placeholder="أو الصق أسئلة امتحانات هون" />
      <button type="button" className="pd-bd-go big" disabled={!ok || busy} onClick={go}><Sparkles size={17} /> {busy ? 'عم ببني…' : 'ابنيه'}</button>
      {busy && prog && <p className="pd-bd-dim">{prog}</p>}
      {err && <p className="pd-bd-msg bad">{err}</p>}
      {log.length > 0 && <ul className="pd-bd-log">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
    </div>
  );
}

/* ---------- «اللي عليك»: what the rules couldn't settle ---------- */
function Todo({ ch, go }) {
  const T = todoOf(ch);
  const err = T.filter((x) => x.lv === 'err'), look = T.filter((x) => x.lv === 'look');
  const row = (x, i) => <li key={i} className={x.lv === 'err' ? 'err' : 'warn'}>{x.lv === 'err' ? <CircleAlert size={16} /> : <Eye size={16} />}<span>{x.msg}</span><button type="button" className="pd-bd-link" onClick={() => go(x.go)}>روح</button></li>;
  return (
    <div className="pd-bd-card">
      <h3><ListChecks size={17} /> اللي عليك</h3>
      <p className="pd-bd-dim">التحدي انبنى: {ch.sections.length} قسم، {ch.questions.length} سؤال، {ch.past.length} سؤال سابق، و{ch.sections.filter((s) => s.scene).length} مشهد. هدول الشغلات اللي القوانين ما بتقدر تحسمها لحالها.</p>
      {!T.length && <p className="pd-bd-msg ok"><Check size={16} /> ما ضل إشي عليك. شوف «الفحص» و«المعاينة» واحفظه.</p>}
      {err.length > 0 && <><h3><CircleAlert size={16} /> لازم قبل النشر ({err.length})</h3><ul className="pd-bd-iss">{err.map(row)}</ul></>}
      {look.length > 0 && <><h3><Eye size={16} /> راجعهم ({look.length})</h3><ul className="pd-bd-iss">{look.slice(0, 80).map(row)}</ul></>}
    </div>
  );
}

/* ---------- the games: every recipe of lib/builder/games.js, what it found, and the developer's choice (ch.games) ---------- */
const itemText = (id, x) => ({
  match: () => `${x.a}: ${x.b}`, class: () => `${x.a} ← ${x.b}`, tf: () => x.q, chain: () => `${x.t}: ${x.i.join(' ← ')}${x.decoy ? ` (الدخيل: ${x.decoy})` : ''}`,
  twin: () => `${x.t}: ${x.a} / ${x.b} (${x.items.length} خانة)`, arrow: () => `${x.t} (${x.a === 1 ? '↑' : '↓'} ${x.w})`,
  clinic: () => `${x.o[x.a]}: ${x.clues.join('، ')}`, why: () => `${x.q} → ${x.o[x.a]}`, body: () => `${x.t}: ${x.yes.join('، ')}`,
}[id] || (() => ''))();
function Games({ ch, setCh, go }) {
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState('');
  const pick = ch.games || {}, off = pick.off || {}, drop = pick.drop || {};
  const games = useMemo(() => allGames(ch), [ch]);
  const set = (p) => setCh((c) => { const g = c.games || {}; return { ...c, games: { off: { ...(g.off || {}), ...(p.off || {}) }, drop: { ...(g.drop || {}), ...(p.drop || {}) } } }; });
  const toggle = (id) => set({ off: { [id]: !off[id] } });
  const flip = (id, key) => { const d = drop[id] || []; set({ drop: { [id]: d.includes(key) ? d.filter((k) => k !== key) : [...d, key] } }); };
  const fetchMols = async () => { setBusy('…'); const m = await molsFor(ch, (t) => setBusy(t)).catch(() => []); setCh((c) => ({ ...c, mols: m })); setBusy(m.length ? `✓ ${m.length} جزيء` : 'ما لقيت جزيئات (لازم أسئلة أصناف أدوية من RxClass أول، أو النت مقطوع)'); };
  const mols = ch.mols || [];
  return (
    <div className="pd-bd-card">
      <h3><Gamepad2 size={17} /> الألعاب</h3>
      <p className="pd-bd-dim">كل لعبة إلها وصفة من الشرائح. اللي إلها بيانات كفاية بتشتغل لحالها، وإنت بتطفي أي وحدة أو بتشيل منها أي عنصر. التحدي المنشور بيبيّن اللي خليته بس.</p>
      <ul className="pd-bd-games">
        {games.map((g) => {
          const kept = g.items.filter((x) => !(drop[g.id] || []).includes(x.key)).length, enough = kept >= g.min, on = enough && !off[g.id];
          return (
            <li key={g.id} className={on ? 'on' : ''}>
              <div className="pd-bd-grow">
                <b>{g.name}</b> <small className="pd-bd-dim">{kept} {g.sub}{!enough ? ` · بدها ${g.min} على الأقل` : ''}</small>
                <p className="pd-bd-dim">{g.from}</p>
              </div>
              {g.items.length > 0 && <button type="button" className="pd-bd-link" onClick={() => setOpen(open === g.id ? null : g.id)}>{open === g.id ? 'سكّر' : 'شوف'}</button>}
              <button type="button" className={`pd-bd-switch ${on ? 'on' : ''}`} disabled={!enough} aria-pressed={on} onClick={() => toggle(g.id)}>{!enough ? 'ما في كفاية' : off[g.id] ? 'مطفية' : 'شغّالة'}</button>
              {open === g.id && (
                <ul className="pd-bd-gitems">
                  {g.items.map((x) => { const gone = (drop[g.id] || []).includes(x.key); return (
                    <li key={x.key} className={gone ? 'gone' : ''}><span dir="auto">{itemText(g.id, x)}</span><button type="button" className="pd-bd-link" onClick={() => flip(g.id, x.key)}>{gone ? <><RotateCcw size={13} /> رجّعه</> : <><X size={13} /> شيله</>}</button></li>
                  ); })}
                </ul>
              )}
            </li>
          );
        })}
        <li className={mols.length && !off.mol3d ? 'on' : ''}>
          <div className="pd-bd-grow">
            <b><Atom size={15} /> {MOL3D.name}</b> <small className="pd-bd-dim">{mols.length} جزيء</small>
            <p className="pd-bd-dim">{MOL3D.from}</p>
            <button type="button" className="pd-bd-ghost" disabled={!!busy && busy !== '' && !/^✓|^ما/.test(busy)} onClick={fetchMols}>{mols.length ? 'جيبهم من جديد' : 'جيب الجزيئات من PubChem'}</button> {busy && <small className="pd-bd-dim">{busy}</small>}
          </div>
          {mols.length > 0 && <button type="button" className="pd-bd-link" onClick={() => setOpen(open === 'mol3d' ? null : 'mol3d')}>{open === 'mol3d' ? 'سكّر' : 'شوف'}</button>}
          <button type="button" className={`pd-bd-switch ${mols.length && !off.mol3d ? 'on' : ''}`} disabled={!mols.length} onClick={() => toggle('mol3d')}>{!mols.length ? 'ما في' : off.mol3d ? 'مطفية' : 'شغّالة'}</button>
          {open === 'mol3d' && (
            <ul className="pd-bd-gitems">
              {mols.map((m) => { const gone = (drop.mol3d || []).includes(m.d); return (
                <li key={m.d} className={gone ? 'gone' : ''}><span dir="ltr">{molName(m)}: {m.p.map((x) => x[1]).join(', ') || '—'}</span><button type="button" className="pd-bd-link" onClick={() => flip('mol3d', m.d)}>{gone ? 'رجّعه' : 'شيله'}</button></li>
              ); })}
            </ul>
          )}
        </li>
      </ul>
      <button type="button" className="pd-bd-go" onClick={() => go('view')}><Eye size={16} /> جرّبهم بالمعاينة</button>
    </div>
  );
}

/* ---------- 2. files ---------- */
function Files({ ch, setCh, next }) {
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [paste, setPaste] = useState('');
  const [prog, setProg] = useState('');   // what the reader is doing now (OCR can take a while)
  const say = (x) => setLog((l) => [...l, x]);
  const slides = async (files) => {
    if (ch.sections.length && !window.confirm('الأقسام الحالية رح تتبدّل باللي بالملفات الجديدة. تكمّل؟')) return;
    setBusy(true); setLog([]);
    try {
      let pages = [];
      for (const f of files) { const p = await readFile(f, setProg); say(`✓ ${f.name}: ${p.length} شريحة/صفحة`); pages = pages.concat(p.map((x) => ({ ...x, n: pages.length + x.n }))); }
      const b = buildSections(pages);
      setCh((c) => {
        const n = { ...c, chapters: b.chapters, sections: b.sections };
        const auto = genQuestions(n);
        const kept = c.questions.filter((q) => q.src === 'dev');
        return { ...n, questions: [...auto, ...kept], past: c.past.map((q) => ({ ...q, sec: '' })) };
      });
      say(`← ${b.chapters.length} شابتر، ${b.sections.length} قسم، والأسئلة انعملت. روح على «الأقسام».`);
    } catch (e) { say(`✗ ${errText(e)}`); }
    setBusy(false);
  };
  const past = async (files, text) => {
    setBusy(true);
    try {
      let t = text || '';
      for (const f of files || []) { const p = await readFile(f, setProg); t += '\n' + pagesText(p); say(`✓ ${f.name}`); }
      const qs = parsePast(t, ch.sections);
      setCh((c) => { const have = new Set(c.past.map((q) => q.id)); return { ...c, past: [...c.past, ...qs.filter((q) => !have.has(q.id))] }; });
      const no = qs.filter((q) => q.a < 0).length;
      say(`← ${qs.length} سؤال سابق${no ? `، منهم ${no} بدون جواب معلّم (علّمهم بـ«الأسئلة»)` : ''}.`);
    } catch (e) { say(`✗ ${errText(e)}`); }
    setBusy(false);
  };
  return (
    <div className="pd-bd-card">
      <h3>السلايدات</h3>
      <p className="pd-bd-dim">PowerPoint (الأفضل) أو PDF أو Word أو صور. فيك ترفع أكثر من ملف، وبيترتبوا بترتيب اختيارهم. الصفحات الممسوحة والصور اللي فيها كلام بتنقرا بالـ OCR لحالها (أبطأ شوي).</p>
      <label className="pd-bd-drop"><Upload size={20} /> اختار ملفات السلايدات<input type="file" multiple hidden accept=".pptx,.pdf,.docx,.txt,.md,image/*" disabled={busy} onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) slides(f); }} /></label>
      <h3>امتحانات سابقة (اختياري)</h3>
      <p className="pd-bd-dim">سؤال بيبلّش برقم، وخياراته a) b) c) أو A. B. — والجواب بنجمة * أو «Answer: B» أو جدول إجابات بالآخر. صور الامتحانات وصور الشاشة بتنقرا بالـ OCR، بس علامة الصح المرسومة ما بتنقرا، فعلّم الجواب بـ«الأسئلة».</p>
      <label className="pd-bd-drop"><Upload size={20} /> اختار ملفات الامتحانات<input type="file" multiple hidden accept=".pdf,.docx,.txt,.md,image/*" disabled={busy} onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) past(f); }} /></label>
      <textarea className="pd-bd-paste" dir="ltr" rows={5} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'أو الصق الأسئلة هون:\n1. Which cell…?\na) … b) …* c) …'} />
      {paste.trim() && <button type="button" className="pd-bd-ghost" disabled={busy} onClick={() => { past([], paste); setPaste(''); }}>اقرأ الأسئلة الملصوقة</button>}
      {busy && <p className="pd-bd-dim">{prog || 'عم بقرا…'}</p>}
      {log.length > 0 && <ul className="pd-bd-log">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      {ch.sections.length > 0 && <button type="button" className="pd-bd-go" onClick={next}>كمّل للأقسام ←</button>}
    </div>
  );
}

/* ---------- 3. sections ---------- */
function Sections({ ch, setCh }) {
  const [open, setOpen] = useState(null);
  const setSec = (id, p) => setCh((c) => ({ ...c, sections: c.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) }));
  const move = (i, d) => setCh((c) => { const a = c.sections.slice(); const j = i + d; if (j < 0 || j >= a.length) return c; [a[i], a[j]] = [a[j], a[i]]; return { ...c, sections: a }; });
  const del = (id) => { if (window.confirm('تحذف القسم وأسئلته؟')) setCh((c) => ({ ...c, sections: c.sections.filter((s) => s.id !== id), questions: c.questions.filter((q) => q.sec !== id) })); };
  const merge = (i) => setCh((c) => { const a = c.sections.slice(); const [s] = a.splice(i, 1); a[i - 1] = { ...a[i - 1], blocks: [...a[i - 1].blocks, ...s.blocks], sl: `${a[i - 1].sl.split('–')[0]}–${s.sl.split('–').pop()}` }; return { ...c, sections: a, questions: c.questions.map((q) => (q.sec === s.id ? { ...q, sec: a[i - 1].id } : q)) }; });
  const addSec = () => setCh((c) => { const id = 's' + hash(Date.now()); return { ...c, chapters: c.chapters.length ? c.chapters : [{ id: 'c1', t: 'الشابتر 1' }], sections: [...c.sections, { id, ch: (c.chapters[c.chapters.length - 1] || { id: 'c1' }).id, h: '', en: '', sl: '', idea: '', blocks: [{ k: 'pts', i: [] }] }] }; });
  if (!ch.sections.length) return <p className="pd-bd-dim">لسا ما في أقسام. ارفع السلايدات بـ«الملفات»، أو <button type="button" className="pd-bd-link" onClick={addSec}>ابدأ بقسم فاضي</button>.</p>;
  return (
    <div className="pd-bd-secs">
      <div className="pd-bd-card">
        <h3>الشابترات</h3>
        {ch.chapters.map((c, i) => <label key={c.id} className="pd-bd-f inl">{i + 1}.<input value={c.t} onChange={(e) => setCh((x) => ({ ...x, chapters: x.chapters.map((y) => (y.id === c.id ? { ...y, t: e.target.value } : y)) }))} /></label>)}
        <button type="button" className="pd-bd-ghost" onClick={() => setCh((x) => ({ ...x, chapters: [...x.chapters, { id: 'c' + hash(Date.now()), t: `الشابتر ${x.chapters.length + 1}` }] }))}><Plus size={15} /> شابتر</button>
      </div>
      <p className="pd-bd-dim">كل قسم بدّه <b>عنوان عربي</b> و<b>سطر «الفكرة»</b> بالعربي — هدول الشغلتين اللي ما بيقدر الموقع يكتبهم لحاله. الباقي جاهز وبتقدر تعدّله.</p>
      {ch.sections.map((s, i) => {
        const bad = !norm(s.h) || !norm(s.idea);
        return (
          <div key={s.id} className={`pd-bd-sec${bad ? ' need' : ''}`}>
            <div className="pd-bd-sech">
              <span className="n">{i + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <input className="h" value={s.h} onChange={(e) => setSec(s.id, { h: e.target.value })} placeholder={`عنوان عربي لـ «${s.en || '…'}»`} />
                <input className="idea" value={s.idea} onChange={(e) => setSec(s.id, { idea: e.target.value })} placeholder="الفكرة: جملة وحدة بالعربي بتلخّص القسم" maxLength={160} />
                <small dir="ltr">{s.en}{s.sl ? ` · slides ${s.sl}` : ''}</small>
                {(s.hSrc === 'translit' || s.hSrc === 'words') && s.h === s.hAuto && <small className="pd-bd-hint">{s.hSrc === 'words' ? 'العنوان مترجم كلمة كلمة، تأكد إنه مزبوط.' : 'العنوان مكتوب بالحروف العربية. اكتب اسم عربي أحسن إذا في.'} أي تعديل الموقع بيتعلّمه للمرات الجاية.</small>}
                {s.scene && <small className="pd-bd-hint"><Clapperboard size={13} /> المشهد: {s.sceneSrc === 'tpl' ? `قالب «${tplName(s)}»` : s.scene}<button type="button" className="pd-bd-link" onClick={() => setSec(s.id, { scene: '', tpl: undefined, sceneSrc: '' })}>شيله</button></small>}
              </div>
            </div>
            <div className="pd-bd-row">
              <select value={s.ch} onChange={(e) => setSec(s.id, { ch: e.target.value })} aria-label="الشابتر">{ch.chapters.map((c, k) => <option key={c.id} value={c.id}>{k + 1}. {c.t}</option>)}</select>
              <button type="button" className="pd-bd-ghost" onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? 'سكّر' : `القوالب (${s.blocks.length})`}</button>
              <button type="button" className="pd-bd-ic" onClick={() => move(i, -1)} aria-label="لفوق"><ChevronUp size={16} /></button>
              <button type="button" className="pd-bd-ic" onClick={() => move(i, 1)} aria-label="لتحت"><ChevronDown size={16} /></button>
              {i > 0 && <button type="button" className="pd-bd-ghost" onClick={() => merge(i)}>ادمجه باللي قبله</button>}
              <button type="button" className="pd-bd-ic" onClick={() => del(s.id)} aria-label="احذف"><Trash2 size={15} /></button>
            </div>
            {open === s.id && (
              <div className="pd-bd-blocks">
                {s.blocks.map((b, k) => (
                  <div key={k} className="pd-bd-blk">
                    <div className="pd-bd-row"><b>{KIND[b.k]}</b>
                      {b.k !== 'key' && <input className="t" value={b.t || ''} placeholder="عنوان القالب (اختياري)" onChange={(e) => setSec(s.id, { blocks: s.blocks.map((x, j) => (j === k ? { ...x, t: e.target.value } : x)) })} />}
                      <button type="button" className="pd-bd-ic" onClick={() => setSec(s.id, { blocks: s.blocks.filter((_, j) => j !== k) })} aria-label="احذف القالب"><Trash2 size={14} /></button>
                    </div>
                    <textarea dir="auto" rows={Math.min(10, toLines(b).split('\n').length + 1)} defaultValue={toLines(b)} onBlur={(e) => setSec(s.id, { blocks: s.blocks.map((x, j) => (j === k ? fromLines(x, e.target.value) : x)) })} />
                    <small className="pd-bd-dim">{b.k === 'terms' ? 'سطر لكل مصطلح: Term | المعنى' : b.k === 'vs' ? 'أول سطر العناوين، وبعدين سطر لكل صف، والخانات بينها |' : 'سطر لكل نقطة'}</small>
                  </div>
                ))}
                <div className="pd-bd-row">{Object.entries(KIND).map(([k, l]) => <button key={k} type="button" className="pd-bd-ghost sm" onClick={() => setSec(s.id, { blocks: [...s.blocks, k === 'key' ? { k, b: '' } : k === 'vs' ? { k, th: ['', 'A', 'B'], rows: [] } : { k, i: [] }] })}>+ {l}</button>)}</div>
              </div>
            )}
          </div>
        );
      })}
      <button type="button" className="pd-bd-ghost" onClick={addSec}><Plus size={15} /> قسم جديد</button>
    </div>
  );
}

/* ---------- 4. questions ---------- */
function Questions({ ch, setCh }) {
  const [tab, setTab] = useState(ch.past.some((q) => q.a < 0) ? 'past' : 'auto');
  const [only, setOnly] = useState('');
  const key = tab === 'past' ? 'past' : 'questions';
  const list = ch[key];
  const setQ = (id, p) => setCh((c) => ({ ...c, [key]: c[key].map((q) => (q.id === id ? { ...q, ...p, ...(q.src === 'auto' ? { src: 'dev' } : {}) } : q)) }));
  const shown = list.filter((q) => !only || q.sec === only).filter((q) => tab !== 'past' || true);
  const [ev, setEv] = useState('');   // what «افحص الأجوبة» is doing
  const runEv = async () => {
    setEv('لحظة…');
    try {
      const res = await checkAnswers(ch, setEv);
      const put = (q) => (res[q.id] ? { ...q, ev: res[q.id], ...(res[q.id].st === 'bad' ? {} : { sure: false }) } : q);
      setCh((c) => ({ ...c, past: c.past.map(put), questions: c.questions.map(put) }));
      const v = Object.values(res);
      setEv(`خلص: ✓ ${v.filter((x) => x.st === 'ok').length} · ✗ ${v.filter((x) => x.st === 'bad').length} · ⚠ ${v.filter((x) => x.st === 'none').length}`);
    } catch (e) { setEv('ما زبط الفحص، تأكد من النت وجرّب كمان مرة.'); }
  };
  const regen = () => setCh((c) => ({ ...c, questions: [...genQuestions(c), ...c.questions.filter((q) => q.src === 'dev')] }));
  const add = () => setCh((c) => ({ ...c, [key]: [{ id: 'd' + hash(Date.now()), sec: only || (c.sections[0] || {}).id, l: tab === 'past' ? 0 : 1, q: '', o: ['', '', '', ''], a: 0, e: '', src: tab === 'past' ? 'past' : 'dev', kind: 'dev' }, ...c[key]] }));
  const secName = (id) => { const s = ch.sections.find((x) => x.id === id); return s ? (s.h || s.en) : '—'; };
  return (
    <div className="pd-bd-qs">
      <div className="pd-bd-row">
        <div className="pd-bd-seg">
          <button type="button" className={tab === 'auto' ? 'on' : ''} onClick={() => setTab('auto')}>أسئلة الموقع ({ch.questions.length})</button>
          <button type="button" className={tab === 'past' ? 'on' : ''} onClick={() => setTab('past')}>سابقة ({ch.past.length}){ch.past.some((q) => q.a < 0) ? ' ⚠' : ''}</button>
        </div>
        <select value={only} onChange={(e) => setOnly(e.target.value)} aria-label="القسم"><option value="">كل الأقسام</option>{ch.sections.map((s, i) => <option key={s.id} value={s.id}>{i + 1}. {s.h || s.en}</option>)}</select>
        {tab === 'auto' && <button type="button" className="pd-bd-ghost" onClick={regen}><Wand2 size={15} /> ولّد من جديد</button>}
        <button type="button" className="pd-bd-ghost" onClick={add}><Plus size={15} /> سؤال</button>
        <button type="button" className="pd-bd-go" disabled={!!ev && !/^خلص|^ما زبط/.test(ev)} onClick={runEv}><ShieldCheck size={16} /> افحص الأجوبة</button>
      </div>
      <p className="pd-bd-dim">«افحص الأجوبة» بيدوّر على دليل لجواب كل سؤال سابق وكل سؤال كتبته: بالشرائح، ببنوك أسئلة الموقع، وبمراجع الأدوية (RxClass من NIH ونشرات openFDA). {ev && <b>{ev}</b>}</p>
      {tab === 'auto' && <p className="pd-bd-dim">الأسئلة انعملت من المصطلحات والجداول والخطوات وجمل 🔑. أي سؤال بتعدّله بيصير «سؤالك» وما بيتمسح لما تولّد من جديد.</p>}
      {!shown.length && <p className="pd-bd-dim">ما في أسئلة هون.</p>}
      {shown.map((q) => (
        <div key={q.id} className={`pd-bd-q${q.a < 0 ? ' need' : ''}`}>
          <div className="pd-bd-row"><small className="pd-bd-tag">{q.src === 'past' ? 'سابق' : q.src === 'dev' ? 'سؤالك' : { term: 'مصطلح', def: 'تعريف', vs: 'مقارنة', step: 'خطوات', tf: 'صح/غلط', not: 'أي وحدة مش', cloze: 'فراغ', num: 'رقم', drug: 'دواء', case: 'حالة' }[q.kind] || 'تلقائي'}</small>
            <select value={q.sec} onChange={(e) => setQ(q.id, { sec: e.target.value })} aria-label="القسم">{ch.sections.map((s, i) => <option key={s.id} value={s.id}>{i + 1}. {secName(s.id)}</option>)}</select>
            {tab === 'auto' && <select value={q.l} onChange={(e) => setQ(q.id, { l: Number(e.target.value) })} aria-label="المرحلة">{[1, 2, 3].map((l) => <option key={l} value={l}>مرحلة {l}</option>)}</select>}
            <button type="button" className="pd-bd-ic" onClick={() => setCh((c) => ({ ...c, [key]: c[key].filter((x) => x.id !== q.id) }))} aria-label="احذف السؤال"><Trash2 size={14} /></button>
          </div>
          {q.ev && <Evidence q={q} onSure={(v) => setCh((c) => ({ ...c, [key]: c[key].map((x) => (x.id === q.id ? { ...x, sure: v } : x)) }))} />}
          <textarea dir="auto" rows={2} value={q.q} onChange={(e) => setQ(q.id, { q: e.target.value })} placeholder="السؤال" />
          {q.a < 0 && !q.sug && <p className="pd-bd-msg bad">ما في جواب معلّم — اضغط الدائرة جنب الجواب الصح.</p>}
          {q.a < 0 && q.sug && (
            <div className="pd-bd-ev sug">
              <Sparkles size={16} aria-hidden="true" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>اقتراح جواب: «{q.o[q.sug.i]}» · ثقة {q.sug.conf} · {q.sug.src}</b>
                <span dir="auto">{q.sug.note}</span>
                {q.sug.link && <a href={q.sug.link} target="_blank" rel="noopener noreferrer">المصدر <ExternalLink size={12} /></a>}
                <button type="button" className="pd-bd-go sm" onClick={() => setQ(q.id, { a: q.sug.i, ev: { st: 'ok', src: q.sug.src, note: q.sug.note, link: q.sug.link, at: q.sug.at } })}><Check size={14} /> اعتمده</button>
              </div>
            </div>
          )}
          {q.o.map((o, k) => (
            <div key={k} className="pd-bd-opt">
              <button type="button" className={q.a === k ? 'on' : ''} onClick={() => setQ(q.id, { a: k })} aria-label="الجواب الصح">{q.a === k ? <Check size={14} /> : null}</button>
              <input dir="auto" value={o} onChange={(e) => setQ(q.id, { o: q.o.map((x, j) => (j === k ? e.target.value : x)) })} />
            </div>
          ))}
          <input dir="auto" className="e" value={q.e} onChange={(e) => setQ(q.id, { e: e.target.value })} placeholder="التوضيح (بيبيّن بعد الجواب)" />
        </div>
      ))}
    </div>
  );
}

function Evidence({ q, onSure }) {
  const e = q.ev;
  const I = e.st === 'ok' ? ShieldCheck : e.st === 'bad' ? ShieldAlert : ShieldQuestion;
  return (
    <div className={`pd-bd-ev ${e.st}`}>
      <I size={16} aria-hidden="true" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <b>{e.st === 'ok' ? 'مدعوم' : e.st === 'bad' ? 'الدليل بيقول غير هيك' : 'ما في دليل'}{e.src ? ` · ${e.src}` : ''}</b>
        <span dir="auto">{e.note}</span>
        {e.link && <a href={e.link} target="_blank" rel="noopener noreferrer">المصدر <ExternalLink size={12} /></a>}
        {e.st === 'bad' && <label className="pd-bd-sure"><input type="checkbox" checked={!!q.sure} onChange={(x) => onSure(x.target.checked)} /> راجعته، والجواب المعلّم صح</label>}
      </div>
    </div>
  );
}

/* ---------- 5. check ---------- */
function Check2({ issues, fix, go }) {
  const err = issues.filter((x) => x.lv === 'err'), warn = issues.filter((x) => x.lv === 'warn'), fx = issues.filter((x) => x.lv === 'fix');
  const where = (w) => (/^قسم/.test(w) ? 'secs' : /سؤال|الأسئلة/.test(w) ? 'qs' : 'info');
  const row = (x, i, I) => <li key={i} className={x.lv}><I size={16} /><span><b>{x.where}</b> {x.msg}</span><button type="button" className="pd-bd-link" onClick={() => go(where(x.where))}>روح</button></li>;
  return (
    <div className="pd-bd-card">
      {!issues.length && <p className="pd-bd-msg ok"><Check size={16} /> كل القوانين ماشية. جاهز للنشر.</p>}
      {fx.length > 0 && <><h3><Wrench size={16} /> الموقع بيصلّحهم لحاله ({fx.length})</h3><ul className="pd-bd-iss">{fx.map((x, i) => row(x, i, Wrench))}</ul><button type="button" className="pd-bd-go" onClick={fix}><Wand2 size={16} /> صلّحهم</button></>}
      {err.length > 0 && <><h3><CircleAlert size={16} /> لازم تتصلّح قبل النشر ({err.length})</h3><ul className="pd-bd-iss">{err.slice(0, 60).map((x, i) => row(x, i, CircleAlert))}</ul></>}
      {warn.length > 0 && <><h3><AlertTriangle size={16} /> تنبيهات ({warn.length})</h3><ul className="pd-bd-iss">{warn.slice(0, 60).map((x, i) => row(x, i, AlertTriangle))}</ul></>}
    </div>
  );
}

function Rules() {
  return (
    <div className="pd-bd-card pd-bd-rules">
      <p className="pd-bd-dim">هاي القوانين اللي الموقع بيمشي عليها لحاله لما يبني تحدي. كل قانون هون الكود بيطبّقه فعلاً.</p>
      {RULES.map((g) => <section key={g.area}><h3>{g.area}</h3><ul>{g.items.map((t) => <li key={t}>{t}</li>)}</ul></section>)}
    </div>
  );
}
