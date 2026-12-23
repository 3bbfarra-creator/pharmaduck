import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Upload, Download, Eye, Palette, Save, Send, CircleAlert, ExternalLink, BookOpen, Loader2, Info, CircleCheck, Gamepad2, Code2, Copy, Sparkles, Layers, FilePlus2, Trash2, FlaskConical, EyeOff, ListChecks } from 'lucide-react';
import { useTw, TwIcon } from '@/lib/tweaks';
import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { listChallenges, getChallenge, saveChallenge, publishChallenge, unpublishChallenge, discardChallenge, trialChallenge, untrialChallenge, linkOf } from '@/lib/devchal';
import { withShare, linkFor } from '@/lib/builder/cover';
import ShareBox from '@/components/ShareBox';
import DraftHistory from '@/components/DraftHistory';
import ChalContentEditor from '@/components/ChalContentEditor';
import { slugOf, hash } from '@/lib/builder/rules';
import { packZip, buildDoc, siteTheme, SANDBOX, hashOf, staticChecks } from '@/lib/builder/extgame';
import { downloadChalPrompt, copyChalPrompt } from '@/lib/builder/chalPrompt';
import { importChallenge, PROBE_NAMES, HOW, mergeParts, readGames, XGAME_MAX } from '@/lib/builder/chalImport';
import CustomChallenge from '@/components/CustomChallenge';
import SubjectChallenge from '@/components/SubjectChallenge';
import { SUBJ_NAMES } from '@/lib/builder/chalImport';

/* «ارفع تحدي من برّا الموقع» (owner, 2026-12-14: «خلي الموقع يبني التحدي من الرابط بنفس نظام التحديات الموجود، مش كأنها
   لعبة… بس انه الشكل يكون زي الباقي»): /dev/upload/challenge. A developer uploads the challenge they made outside the
   site (.html, or .zip with index.html); the site runs it hidden once to read the data it keeps (lib/builder/chalImport.js),
   builds a challenge in the site's own format and shows it with components/CustomChallenge.jsx — the same look, stages
   and stars as the other challenges built on the site. Stored like them in dev_chal (slug «u-…», grp y12 | y34 | y5,
   draft → the owner publishes), so its card joins /challenges in that year. The original page can be kept as a game in
   the challenge's «ألعاب» tab (ch.xgame), when it has a game of its own. */

const CACHE = 'pd_chalup_cache';
const YEARS = [['y12', 'السنة الأولى والثانية'], ['y34', 'السنة الثالثة والرابعة'], ['y5', 'السنة الخامسة']];
const TABS = [['file', 'الملف', Upload], ['edit', 'المحتوى', ListChecks], ['look', 'الاسم والسنة', Palette], ['try', 'جرّب', Eye]];   // «المحتوى» (2026-12-19): components/ChalContentEditor.jsx
const ERR = { link: 'هالرابط مستعمل لإشي تاني أو مش زابط. غيّره بخانة «الرابط».', dev: 'هالحساب مش من المطورين.', admin: 'النشر لصاحب الموقع بس.', big: 'التحدي كبير كثير (أكثر من 1.8 MB).', bad: 'في معلومة ناقصة (الاسم؟).' };
const errText = (e) => ERR[(e && (e.code || e.message)) || ''] || 'ما زبط، تأكد من النت وجرّب كمان مرة.';
const mine = (m) => /^u-/.test(m.slug || '');
const slugFor = (c) => c.slug || ('u-' + (slugOf(c.en) || hash(c.title || String(Date.now())).toLowerCase().replace(/[^a-z0-9]/g, ''))).slice(0, 40).replace(/-+$/, '');
// one chapter made from a short file takes the challenge's own name
const named = (c) => ({ ...c, chapters: (c.chapters || []).map((x) => (x.one ? { ...x, t: (c.title || '').trim() || 'الشرح' } : x)) });
const fresh = () => ({ slug: '', title: '', en: '', sub: '', icon: '📘', grp: 'y34', chapters: [], sections: [], questions: [], past: [], games: {}, src: 'upload', up: null });

/* «برومبت التحدي» (owner, 2026-12-14): copy it for an AI, or keep it as a file */
export function PromptBtns() {
  const [done, setDone] = useState('');
  const copy = async () => { const ok = await copyChalPrompt(); setDone(ok ? 'انتسخ البرومبت. الصقه للذكاء الاصطناعي مع السلايدات.' : 'ما زبط النسخ، حمّله ملف.'); setTimeout(() => setDone(''), 4000); };
  return (
    <>
      <button type="button" className="pd-bd-ghost" onClick={copy}><Copy size={15} /> انسخ برومبت التحدي</button>
      <button type="button" className="pd-bd-ghost" onClick={downloadChalPrompt}><Download size={15} /> حمّل البرومبت</button>
      {done && <p className="pd-bd-msg ok" role="status">{done}</p>}
    </>
  );
}

/* runs the uploaded page hidden (sandboxed) and hands back the data it keeps and its page after its code ran */
function Probe({ html, onDone }) {
  const frame = useRef(null);
  const [doc] = useState(() => buildDoc(html, { theme: siteTheme(), test: true, probe: PROBE_NAMES }));
  useEffect(() => {
    let done = false;
    const finish = (x) => { if (!done) { done = true; onDone(x); } };
    const on = (ev) => { if (frame.current && ev.source === frame.current.contentWindow && ev.data && ev.data.pd === 1 && ev.data.t === 'probe') finish(ev.data.x || {}); };
    window.addEventListener('message', on);
    const id = setTimeout(() => finish({}), 6000);
    return () => { window.removeEventListener('message', on); clearTimeout(id); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <iframe ref={frame} className="pd-ext-probe" title="قراءة التحدي" srcDoc={doc} sandbox={SANDBOX} aria-hidden="true" tabIndex={-1} />;
}

export function ChalRules() {
  return (
    <div className="pd-ext-rules">
      <section><h3><Sparkles size={15} /> أسهل طريقة: «برومبت التحدي»</h3>
        <ol>
          <li>انسخ «برومبت التحدي» أو حمّله.</li>
          <li>اعطيه لذكاء اصطناعي (Claude، ChatGPT…) مع سلايدات المادة والامتحانات السابقة. أو خلّي <Link to="/dev/extract">«استخرج النصوص»</Link> يطلّع النص من ملفاتك ويحطه مع البرومبت بملف واحد.</li>
          <li>بيرجّعلك ملف HTML جاهز: شرح بشكل الموقع، فصول وأقسام، مشاهد متحركة، أسئلة بثلاث مراحل، والامتحانات السابقة بأجوبة متأكد منها.</li>
          <li>ارفعه هون، وشوفه بـ«جرّب»، وصلّح اللي بدك إياه قبل ما يتنشر.</li>
          <li>إذا طلّعه على كم رد (لأنه كبير)، اكتبله «كمّل» لحد ما يخلص، وبعدين الصق كل الردود ورا بعض بـ«الصق أجزاء»، والموقع بيجمعهم.</li>
        </ol>
        <div className="pd-bd-row"><PromptBtns /></div>
      </section>
      <section><h3>صيغة «فسيولوجية الأمراض»</h3>
        <ul>
          <li>البرومبت بيطلّع التحدي بصيغة تحدي «فسيولوجية الأمراض»: <code>chapters</code> و<code>lessons</code> و<code>qbank</code> و<code>past</code> و<code>exams</code> و<code>games</code>.</li>
          <li>هيك التحدي بيشتغل على نفس محرّكه: «الشرح» بالمحاضرات، «الأسئلة» بأربع مراحل (الأساسيات، الآليات، الحالات، الزعيم) مع البطة والقلوب، امتحان تجريبي، «أسئلة سابقة»، و«طبّق معلوماتك» بألعاب الذكاء الاصطناعي بيصمّمها للمادة.</li>
          <li>كل لعبة بلوك <code>{'<template id="pd-game-…" data-name data-ic data-d>'}</code> بآخر الملف، وبتنفحص زي ألعاب المطورين من برّا: ولا ملف ولا اتصال من برّا، وبتشتغل معزولة.</li>
        </ul>
      </section>
      <section><h3>كيف الموقع بيقرا تحديك</h3>
        <ul>
          <li>الموقع ما بيعرض صفحتك زي ما هي: بيقرا الشرح والأسئلة منها وبيبني تحدي بنظام الموقع وشكله (الشرح الموحّد، «تحدّى نفسك» بالمراحل والنجوم، الامتحانات السابقة، وألعاب من الشرح).</li>
          <li>أحسن طريقة: بلوك بيانات بالصفحة <code>{'<script type="application/json" id="pd-challenge">'}</code> فيه <code>sections</code> و<code>questions</code> و<code>past</code>.</li>
          <li>أو بالكود: مصفوفة أقسام (SECS أو sections) ومصفوفة أسئلة (QS أو questions).</li>
          <li>أو صفحة HTML عادية: كل قسم <code>.pd-sec</code> أو عنوان h2/h3، ونقاطه بـ li، وجداوله table. السؤال <code>.pd-q</code> بخيارات <code>.pd-opt</code> والصح عليه <code>.ok</code> أو <code>data-a</code>.</li>
        </ul>
      </section>
      <section><h3>شكل القسم والسؤال</h3>
        <ul className="pd-ext-api">
          <li>قسم: <code>h</code> العنوان بالعربي، <code>en</code> بالإنجليزي، <code>idea</code> سطر «الفكرة»، <code>blocks</code> بلوكات الشرح الموحّد (pts، terms، steps، flow، vs، chips، key)، أو بدالها <code>pts</code> نقاط و<code>terms</code> مصطلحات و<code>key</code> المعلومة المهمة، <code>ch</code> اسم الشابتر، <code>sl</code> أرقام السلايدات.</li>
          <li>سؤال: <code>q</code> السؤال، <code>o</code> الخيارات، <code>a</code> رقم الجواب الصح (من 0) أو نصّه، <code>why</code> الشرح، <code>sec</code> رقم القسم (من 0)، <code>l</code> المرحلة 1 أو 2 أو 3، <code>past: true</code> إذا من امتحان سابق.</li>
          <li>نقطة بشكل «English term: المعنى بالعربي» بتصير لحالها بالمصطلحات.</li>
          <li>مشهد متحرك «شوف كيف بيصير»: <code>scene</code> بالقسم. يا اسم مشهد من مشاهد الموقع مع تبويبه (مثلاً <code>pk:oral</code> أو <code>nephron:gfr</code>)، يا قالب من أربعة بيتعمل من القسم نفسه: <code>steps</code> أو <code>cycle</code> (بدو steps أو flow فيه 3 خطوات)، <code>compare</code> (جدول vs بثلاث أعمدة)، <code>organ</code> (pts فيه 3 نقاط). و<code>organ</code> العضو اللي بيفتح عليه: brain، heart، lung، liver، kidney، gut، stomach، nerve، bone، gall.</li>
        </ul>
      </section>
      <section><h3>القوانين</h3>
        <ul>
          <li>ملف .html واحد، أو .zip فيه index.html، وأقل من 1.7 MB.</li>
          <li>فيه قسم شرح واحد على الأقل. الأسئلة بدون جواب صح ما بتنضاف.</li>
          <li>المعلومات من سلايدات المادة، وصاحب الموقع بيراجعه قبل ما ينشره.</li>
        </ul>
      </section>
    </div>
  );
}

/* «الصق الأجزاء» (owner, 2026-12-14): an AI that answers the prompt in several replies. Everything is pasted here, one reply
   after another (or added as files), and mergeParts() joins the pd-challenge blocks and the game templates into one page,
   which then goes through the same reading as an uploaded file.
   Games alone (owner, 2026-12-14: «برومبت ابعته لجيميني عشان يسوي الالعاب جزء لحاله»): text with game templates and no
   pd-challenge part is added to the subject challenge already read, instead of building a new one. */
function PartsBox({ onBuild, onGames }) {
  const [text, setText] = useState('');
  const [bad, setBad] = useState('');
  const m = useMemo(() => mergeParts(text), [text]);
  const add = async (files) => {
    const all = await Promise.all([...files].map((f) => f.text().catch(() => '')));
    setText((t) => [t, ...all].filter(Boolean).join('\n\n'));
  };
  const s = m.sum;
  /* no pd-challenge part (owner, 2026-12-14, pasting Gemini's whole challenge page and its games file):
     'page'  a whole page whose data is in its code (const DATA…): it is read as an uploaded file, with the games beside it
     'games' game templates alone, added to the subject challenge already read
     'nochal' the same with no subject challenge read yet: say so instead of «no part» */
  const xg = useMemo(() => (s.parts ? null : readGames(text)), [text, s.parts]);
  const page = !s.parts && /<script\b/i.test(text.replace(/<template\b[\s\S]*?<\/template>/gi, '')) && /<(html|body)\b/i.test(text);
  const mode = s.parts ? 'parts' : page ? 'page' : xg && xg.games.length ? (onGames ? 'games' : 'nochal') : 'none';
  const nG = xg ? xg.games.length : 0, gN = nG === 1 ? 'لعبة وحدة' : `${nG} ألعاب`;
  return (
    <div className="pd-bd-card pd-parts">
      <p className="pd-bd-dim">إذا الذكاء الاصطناعي طلّع التحدي على كم رد، الصق كل الردود هون ورا بعض بالترتيب (الرد كامل، عادي إذا فيه كلام أو ```). الموقع بيلاقي الأجزاء وبيجمعهم لملف واحد.</p>
      <textarea dir="ltr" rows={9} value={text} onChange={(ev) => { setText(ev.target.value); setBad(''); }} placeholder={'<script type="application/json" id="pd-challenge">{ "chapters": … }</script>\n\n<script type="application/json" id="pd-challenge">{ "qbank": … }</script>\n\n<template id="pd-game-…">…</template>'} />
      <div className="pd-bd-row">
        <label className="pd-bd-ghost"><FilePlus2 size={15} /> أضف ملفات<input type="file" multiple accept=".html,.htm,.txt,.md,.json,text/*" hidden onChange={(ev) => { const f = ev.target.files; if (f && f.length) add(f); ev.target.value = ''; }} /></label>
        {text && <button type="button" className="pd-bd-ghost" onClick={() => setText('')}>امسح</button>}
      </div>
      {text && mode !== 'parts' && mode !== 'none' ? (
        <ul className="pd-ext-checks">
          {mode === 'page' && <li className="ok"><CircleCheck size={16} className="ok" /><div>
            <span>صفحة تحدي كاملة، الموقع بيشغّلها مخفي وبيقرا بياناتها من الكود</span>
            {nG > 0 && <small>ومعها {gN}: {xg.games.map((g) => g.name).join(' · ')}</small>}
          </div></li>}
          {mode !== 'page' && <li className={mode === 'games' ? 'ok' : 'warn'}>{mode === 'games' ? <CircleCheck size={16} className="ok" /> : <Info size={16} />}<div>
            <span>{gN} لـ«طبّق معلوماتك»</span>
            <small>{mode === 'games' ? xg.games.map((g) => g.name).join(' · ') : 'ارفع ملف التحدي أول (أو افتحه من المسودات)، وبعدين الصق الألعاب هون. أو الصق ملف التحدي والألعاب مع بعض.'}</small>
          </div></li>}
          {[...xg.notes, ...m.notes.filter((n) => /لعب/.test(n))].map((n, i) => <li key={i} className="warn"><Info size={16} /><div><span>{n}</span></div></li>)}
        </ul>
      ) : text && (
        <ul className="pd-ext-checks">
          <li className={s.parts ? 'ok' : 'bad'}>{s.parts ? <CircleCheck size={16} className="ok" /> : <CircleAlert size={16} />}<div>
            <span>{s.parts ? `${s.parts === 1 ? 'جزء واحد' : s.parts === 2 ? 'جزئين' : `${s.parts} أجزاء`}${s.bad ? `، و${s.bad} مش كاملين` : ''}` : 'ما لقينا ولا جزء فيه بيانات التحدي'}</span>
            {s.parts > 0 && <small>{s.chapters} محاضرة · شرح لـ{s.lessons} · {s.questions} سؤال · {s.past} سؤال سابق · {s.games} ألعاب</small>}
          </div></li>
          {m.notes.map((n, i) => <li key={i} className="warn"><Info size={16} /><div><span>{n}</span></div></li>)}
        </ul>
      )}
      {bad && <p className="pd-bd-msg bad">{bad}</p>}
      {mode === 'games' ? (
        <button type="button" className="pd-bd-go" onClick={() => onGames(xg.games)}><Gamepad2 size={16} /> زيد الألعاب للتحدي</button>
      ) : <button type="button" className="pd-bd-go" disabled={mode !== 'parts' && mode !== 'page'} onClick={() => {
        const h = mode === 'page' ? text : m.html;
        if (h.length > 1700000) { setBad('الأجزاء مع بعض أكبر من 1.7 MB.'); return; }
        onBuild(h, mode === 'page' ? 1 : s.parts);
      }}><Layers size={16} /> جمّع وابني التحدي</button>}
    </div>
  );
}

export default function ChalUploadPage() {
  const { dev, admin } = useTw();
  const [c, setC] = useState(() => { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch { return null; } });
  const [tab, setTab] = useState('file');
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(null);   // {html, name, files}
  const [err, setErr] = useState('');
  const [rules, setRules] = useState(false);
  const [parts, setParts] = useState(false);
  const [pick, setPick] = useState(false);
  const [tryKey, setTryKey] = useState(0);
  useEffect(() => { try { if (c) localStorage.setItem(CACHE, JSON.stringify(c)); else localStorage.removeItem(CACHE); } catch { /* full */ } }, [c]);
  // the list is read again every time it shows, so a challenge just saved as a draft is in «مسودات» (owner, 2026-12-17)
  useEffect(() => { if (dev && !c) listChallenges().then(setList).catch(() => setList({ live: [], draft: [] })); }, [dev, !c]); // eslint-disable-line react-hooks/exhaustive-deps
  // ?open=<slug>: a draft opened from «المسودات» in the panel
  const [qs] = useSearchParams();
  const want = qs.get('open');
  useEffect(() => {
    if (!dev || !want || (c && c.slug === want)) return;
    if (c && !window.confirm('عندك تحدي مفتوح. تفتح المسودة مكانه؟ اللي ما حفظته منه بيروح.')) return;
    getChallenge(want, true).then((j) => { setC({ ...fresh(), ...j.ch }); setTab('file'); }).catch(() => setMsg(['bad', 'ما لقينا هالمسودة.']));
  }, [dev, want]); // eslint-disable-line react-hooks/exhaustive-deps
  const probs = useMemo(() => {
    if (!c) return [];
    const out = [];
    if (!(c.title || '').trim()) out.push('اكتب اسم التحدي (تبويب «الاسم والسنة»).');
    if (!linkFor(c)) out.push('اكتب رابط التحدي بالإنجليزي (تبويب «الاسم والسنة»).');
    if (!c.sections.length) out.push('ارفع ملف التحدي: لسا ما في أقسام شرح.');
    if (c.up && c.up.bad) out.push('في ملفات أو اتصالات من برّا الموقع بالملف الأصلي: شيلها، أو اطفي «خلّي الملف الأصلي لعبة».');
    try { if (JSON.stringify(c).length > 1750000) out.push('التحدي كبير كثير: صغّر الصور بالملف الأصلي أو اطفي «خلّي الملف الأصلي لعبة».'); } catch { /* */ }
    return out;
  }, [c]);
  if (!dev) return <Navigate to="/" replace />;
  const up = (p) => setC((x) => ({ ...x, ...p }));
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { const r = await fn(); if (ok) setMsg(['ok', typeof ok === 'function' ? ok(r) : ok]); } catch (e) { setMsg(['bad', errText(e)]); } setBusy(false); };
  const open = (slug, draft) => run(async () => { const j = await getChallenge(slug, draft); setC({ ...fresh(), ...j.ch }); setTab('file'); });
  // «احذفها» (owner, 2026-12-17: «بتسوي زر اذا بدي احذف شي»): off the site and gone, draft included. The owner only.
  const drop = (m) => { if (!window.confirm(`تحذف «${m.title || m.slug}» من الموقع؟ بتختفي عن الطلاب وما بترجع (حتى المسودة بتنمسح).`)) return;
    run(async () => { await unpublishChallenge(m.slug).catch(() => {}); await discardChallenge(m.slug).catch(() => {}); await untrialChallenge(m.slug).catch(() => {}); if (c && c.slug === m.slug) setC(null); setList(await listChallenges()); }, `انحذفت «${m.title || m.slug}».`); };
  const file = async (f) => {
    setErr('');
    try {
      let html, files = 1;
      if (/\.zip$/i.test(f.name)) ({ html, files } = packZip(await f.arrayBuffer()));
      else if (/\.html?$/i.test(f.name)) html = await f.text();
      else throw Object.assign(new Error('type'), { code: 'type' });
      if (html.length > 1700000) throw Object.assign(new Error('big'), { code: 'big' });
      setReading({ html, name: f.name, files });
    } catch (e) {
      setErr({ zip: 'ما قدرنا نفتح الـ zip.', noindex: 'ما لقينا index.html جوّا الـ zip.', type: 'ارفع ملف .html أو .zip.', big: 'الملف أكبر من 1.7 MB.' }[e.code] || 'ما قدرنا نقرا الملف.');
    }
  };
  // the probe is back: build the challenge in the site's format, keep the name/year/icon the developer already set
  const x0 = (a, b) => ((a || '').trim() ? a : b || '');
  const built = (probe) => {
    const r = importChallenge(reading.html, probe, c.title);
    const st = staticChecks(reading.html);
    const bad = st.ext[0] !== 'ok' || st.net[0] !== 'ok';
    const keep = c.xgame ? { xgame: { html: reading.html, shape: 'tall', hash: hashOf(reading.html) } } : {};
    // the pathophysiology format (ch.kind 'subject') brings its lectures' front page and seven games too
    // the challenge's own games pass the same file checks as the developers' outside games (nothing from outside, no net)
    if (r.kind === 'subject' && r.subj.xgames) {
      r.subj.xgames = r.subj.xgames.filter((g) => {
        const k = staticChecks(g.html), ok = k.ext[0] === 'ok' && k.net[0] === 'ok';
        if (!ok) r.notes.push(`اللعبة «${g.name}» بتجيب ملفات أو بتتصل من برّا الموقع، فما انضافت: ${[k.ext[1], k.net[1]].filter(Boolean).join(' · ')}`);
        return ok;
      });
    }
    const subj = r.kind === 'subject' ? { kind: 'subject', subj: r.subj, title: x0(c.title, r.title), en: x0(c.en, r.en) } : { kind: undefined, subj: undefined };
    setC((x) => ({ ...x, ...subj, chapters: r.chapters, sections: r.sections, questions: r.questions, past: r.past,
      up: { name: reading.name, files: reading.files, how: r.how, notes: r.notes, size: reading.html.length, html: reading.html, bad: !!x.xgame && bad, badWhy: bad ? [st.ext[1], st.net[1]].filter(Boolean).join(' · ') : '' }, ...keep }));
    setReading(null);
    // the site's own scenes it names: the file has to be there (a missing one comes back as the site's page, not a script)
    if (r.scenes && r.scenes.length) {
      Promise.all(r.scenes.map((n) => fetch(`/challenge/scenes/${n}.js`).then((x) => (x.ok && /javascript/.test(x.headers.get('content-type') || '') ? null : n)).catch(() => n)))
        .then((miss) => {
          const gone = new Set(miss.filter(Boolean));
          if (!gone.size) return;
          setC((x) => ({ ...x,
            sections: x.sections.map((s) => (s.scene && !s.tpl && gone.has(s.scene.split(':')[0]) ? (({ scene, ...rest }) => rest)(s) : s)),
            up: x.up ? { ...x.up, notes: [...(x.up.notes || []), `ما في مشهد بالموقع اسمه: ${[...gone].join('، ')}، فانشال من القسم.`] } : x.up }));
        });
    }
  };
  // games pasted on their own join the subject challenge already read: same checks as a file's games, a game with the same id is replaced
  const addGames = (gs) => {
    const notes = [];
    const ok = gs.filter((g) => {
      const k = staticChecks(g.html), good = k.ext[0] === 'ok' && k.net[0] === 'ok';
      if (!good) notes.push(`اللعبة «${g.name}» بتجيب ملفات أو بتتصل من برّا الموقع، فما انضافت: ${[k.ext[1], k.net[1]].filter(Boolean).join(' · ')}`);
      return good;
    });
    setParts(false);
    setC((x) => {
      const ids = new Set(ok.map((g) => g.id));
      const all = [...((x.subj && x.subj.xgames) || []).filter((g) => !ids.has(g.id)), ...ok];
      if (all.length > XGAME_MAX) notes.push(`أكثر من ${XGAME_MAX} ألعاب: آخر ${all.length - XGAME_MAX} ما انضافوا.`);
      return { ...x, subj: { ...x.subj, xgames: all.slice(0, XGAME_MAX) },
        up: x.up ? { ...x.up, notes: [...(x.up.notes || []).filter((n) => !/ما في ألعاب/.test(n)), `انضاف ${ok.length === 1 ? 'لعبة وحدة' : `${ok.length} ألعاب`} لـ«طبّق معلوماتك».`, ...notes] } : x.up };
    });
  };
  const toggleGame = () => setC((x) => {
    if (x.xgame) { const { xgame, ...rest } = x; return { ...rest, up: x.up ? { ...x.up, bad: false } : x.up }; }
    if (!x.up || !x.up.html) return x;
    return { ...x, xgame: { html: x.up.html, shape: 'tall', hash: hashOf(x.up.html) }, up: { ...x.up, bad: !!x.up.badWhy } };
  });
  // what is stored: the challenge itself; the uploaded page only when it is kept as a game
  const save = async () => { const { up: u, ...rest } = named(c); const x = await withShare({ ...rest, slug: slugFor(c), kind: c.kind === 'subject' ? 'subject' : undefined, up: u ? { name: u.name, how: u.how, notes: u.notes } : null }, 'تحدي'); const sr = await saveChallenge(x); setC({ ...c, slug: x.slug, link: x.link, cover: x.cover }); return Object.defineProperty(x, 'onTrial', { value: !!(sr && sr.trial) }); };

  /* ---------- the list ---------- */
  if (!c) {
    const items = (l) => (l || []).filter(mine);
    return (
      <div className="pd-bd" dir="rtl">
        <Helmet><title>ارفع تحدي من برّا الموقع | PharmaDuck</title></Helmet>
        <h1>ارفع تحدي من برّا الموقع</h1>
        <p className="pd-bd-dim">ارفع التحدي اللي عملته برّا الموقع (.html أو .zip). الموقع بيقرا الشرح والأسئلة منه وبيبنيه تحدي بنظام الموقع وشكله: الشرح الموحّد، «تحدّى نفسك» بالمراحل والنجوم، الامتحانات السابقة، وألعاب من الشرح. وبيطلع كرت بالسنة اللي بتختارها.</p>
        <div className="pd-bd-row">
          <button type="button" className="pd-bd-go" onClick={() => { setC(fresh()); setTab('file'); }}><Upload size={16} /> ارفع تحدي جديد</button>
          <PromptBtns />
          <button type="button" className="pd-bd-ghost" onClick={() => setRules(!rules)}><BookOpen size={15} /> {rules ? 'سكّر' : 'كيف بيقراه'}</button>
        </div>
        {rules && <div className="pd-bd-card"><ChalRules /></div>}
        {list === null && <p className="pd-bd-dim">لحظة…</p>}
        {list && items(list.draft).length > 0 && <><h2>مسودات</h2><ul className="pd-bd-list">{items(list.draft).map((m) => <li key={'d' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {m.by}</small></span></button></li>)}</ul></>}
        {/* «للتجريب» (owner, 2026-12-19): on the site for developers only */}
        {list && items(list.trial || []).length > 0 && <><h2>للتجريب <small className="pd-bd-dim">بتبين للمطورين بس</small></h2><ul className="pd-bd-list">{items(list.trial || []).map((m) => <li key={'t' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {linkOf(m)} · {m.by}</small></span></button><button type="button" className="pd-bd-ic" disabled={busy} aria-label="اسحبها من التجريب" title="اسحبها من التجريب" onClick={() => run(async () => { await untrialChallenge(m.slug); setList(await listChallenges()); }, 'انسحبت من التجريب.')}><EyeOff size={15} /></button></li>)}</ul></>}
        {list && items(list.live).length > 0 && <><h2>منشورة</h2><ul className="pd-bd-list">{items(list.live).map((m) => <li key={'l' + m.slug}><button type="button" onClick={() => open(m.slug, false)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {linkOf(m)}</small></span></button>{admin && <button type="button" className="pd-bd-ic" disabled={busy} aria-label="احذفها" title="احذفها من الموقع" onClick={() => drop(m)}><Trash2 size={15} /></button>}</li>)}</ul></>}
        {list && !items(list.draft).length && !items(list.live).length && <p className="pd-bd-dim">لسا ما في تحديات مرفوعة.</p>}
        {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
      </div>
    );
  }

  const u = c.up || {};
  const nQ = c.questions.length, nP = c.past.length;
  const nS = c.sections.filter((s) => s.scene).length, nT = c.sections.filter((s) => s.tpl).length;
  const xG = (c.kind === 'subject' && c.subj && c.subj.xgames) || [];
  const nG = c.kind === 'subject' && c.subj ? Object.values(c.subj.games || {}).reduce((a, g) => a + g.length, 0) + xG.length : 0;
  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>{`${c.title || 'تحدي جديد'} | ارفع تحدي من برّا الموقع`}</title></Helmet>
      <div className="pd-bd-head">
        <button type="button" className="pd-bd-ghost" onClick={() => window.confirm('ترجع للقائمة؟ الشغل بيضل محفوظ بس إذا حفظته مسودة.') && setC(null)}>← رجوع</button>
        <b><TwIcon e={c.icon} size={16} /> {c.title || 'تحدي جديد من برّا الموقع'}</b>
      </div>
      <nav className="pd-bd-steps">{TABS.filter(([k]) => k !== 'edit' || c.sections.length).map(([k, l, I]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => { setTab(k); if (k === 'try') setTryKey(tryKey + 1); }}><span><I size={14} /></span>{l}</button>)}</nav>

      {tab === 'file' && (
        <div className="pd-bd-card">
          <p className="pd-bd-dim">ارفع ملف التحدي (.html أو .zip فيه index.html). الموقع بيشغّله مخفي مرة وحدة عشان يقرا الشرح والأسئلة، وبيبنيه بنظام التحديات تبع الموقع.</p>
          <div className="pd-bd-row">
            <label className="pd-bd-go"><Upload size={16} /> {c.sections.length ? 'غيّر الملف' : 'ارفع التحدي'}<input type="file" accept=".html,.htm,.zip,text/html,application/zip" hidden onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) file(f); }} /></label>
            <button type="button" className={`pd-bd-ghost${parts ? ' on' : ''}`} onClick={() => setParts(!parts)}><Layers size={15} /> الصق أجزاء</button>
            <button type="button" className="pd-bd-ghost" onClick={() => setRules(!rules)}><BookOpen size={15} /> {rules ? 'سكّر' : 'كيف بيقراه'}</button>
            <PromptBtns />
          </div>
          {parts && !reading && <PartsBox onGames={c.kind === 'subject' && c.subj ? addGames : null} onBuild={(html, n) => { setErr(''); setParts(false); setReading({ html, name: `أجزاء ملزوقة (${n})`, files: n }); }} />}
          {rules && <ChalRules />}
          {err && <p className="pd-bd-msg bad">{err}</p>}
          {reading && <><p className="pd-bd-dim"><Loader2 size={14} className="spin" /> عم نقرا التحدي…</p><Probe key={reading.name + reading.html.length} html={reading.html} onDone={built} /></>}
          {!reading && c.sections.length > 0 && (
            <>
              <h3 className="pd-ge-h"><CircleCheck size={16} /> اللي بناه الموقع</h3>
              <ul className="pd-ext-checks">
                <li className="ok"><CircleCheck size={16} className="ok" /><div><span>{c.chapters.length} {c.kind === 'subject' ? 'محاضرة' : 'شابتر'}، {c.sections.length} قسم شرح</span><small>{named(c).chapters.map((x) => x.t).join(' · ')}</small></div></li>
                {c.kind === 'subject'
                  ? <li className={nQ ? 'ok' : 'warn'}>{nQ ? <CircleCheck size={16} className="ok" /> : <Info size={16} className="warn" />}<div><span>{nQ} سؤال بـ«الأسئلة» (4 مراحل لكل محاضرة){nP ? ` و${nP} بـ«أسئلة سابقة»` : ''}</span><small>{[1, 2, 3, 4].map((l) => `${['الأساسيات', 'الآليات', 'الحالات', 'الزعيم'][l - 1]} ${c.questions.filter((q) => q.l === l).length}`).join(' · ')}</small></div></li>
                  : <li className={nQ ? 'ok' : 'warn'}>{nQ ? <CircleCheck size={16} className="ok" /> : <Info size={16} className="warn" />}<div><span>{nQ} سؤال لـ«تحدّى نفسك»{nP ? ` و${nP} من امتحانات سابقة` : ''}</span></div></li>}
                {c.kind === 'subject' && <li className={nG ? 'ok' : 'warn'}>{nG ? <CircleCheck size={16} className="ok" /> : <Info size={16} className="warn" />}<div><span>{xG.length ? `«طبّق معلوماتك»: ${xG.length} ألعاب معمولة للمادة` : nG ? `«طبّق معلوماتك»: ${Object.keys(c.subj.games).length} ألعاب` : 'ما في ألعاب لـ«طبّق معلوماتك»'}</span>{nG > 0 && <small>{xG.length ? xG.map((g) => g.name).join(' · ') : Object.keys(c.subj.games).map((g) => `${SUBJ_NAMES[g]} ${c.subj.games[g].length}`).join(' · ')}</small>}</div></li>}
                {nS > 0 && <li className="ok"><CircleCheck size={16} className="ok" /><div><span>{nS} مشهد متحرك «شوف كيف بيصير»</span><small>{nT ? `${nT} منهم من قوالب المشاهد` : 'من مشاهد الموقع'}</small></div></li>}
                {u.how && <li className="ok"><Code2 size={16} className="ok" /><div><span>قريناه {HOW[u.how] || ''}</span>{u.name && <small dir="auto">{u.name}</small>}</div></li>}
                {(u.notes || []).map((n) => <li key={n} className="warn"><Info size={16} className="warn" /><div><span>{n}</span></div></li>)}
              </ul>
              {c.kind !== 'subject' && <div className="pd-bd-f"><span>اللعبة الأصلية</span><small>إذا ملفك فيه لعبة أو إشي تفاعلي، خلّيه يطلع كمان بتبويب «ألعاب» بالتحدي (بيشتغل معزول زي ألعاب المطورين).</small>
                <button type="button" className={`pd-bd-switch ${c.xgame ? 'on' : ''}`} aria-pressed={!!c.xgame} disabled={!u.html && !c.xgame} onClick={toggleGame}><Gamepad2 size={14} /> خلّي الملف الأصلي لعبة: {c.xgame ? 'شغّال' : 'مطفي'}</button>
                {c.xgame && u.badWhy && <small className="pd-bd-msg bad">{u.badWhy}</small>}
              </div>}
              <p className="pd-bd-dim">شوفه بتبويب «جرّب»: نفس شكل باقي التحديات.</p>
            </>
          )}
        </div>
      )}

      {tab === 'edit' && <ChalContentEditor c={c} setC={setC} />}

      {tab === 'look' && (
        <div className="pd-bd-card">
          <label className="pd-bd-f">اسم التحدي<input value={c.title} onChange={(ev) => up({ title: ev.target.value })} placeholder="مثلاً: مضادات التخثر" /></label>
          <label className="pd-bd-f">بالإنجليزي<input dir="ltr" value={c.en} onChange={(ev) => up({ en: ev.target.value })} placeholder="Challenge name" /></label>
          <label className="pd-bd-f">سطر تحت الاسم<input value={c.sub || ''} onChange={(ev) => up({ sub: ev.target.value })} placeholder="مثلاً: الوارفارين والهيبارين، شرح وأسئلة" /></label>
          <ShareBox c={c} up={up} kind="تحدي" />
          <div className="pd-bd-f"><span>الأيقونة</span>
            <button type="button" className="pd-bd-icon" onClick={() => setPick(!pick)}><TwIcon e={c.icon} size={24} /><small>{iconName(c.icon) || ''}</small></button>
            {pick && <div className="pd-bd-icons">{ICON_CHOICES.map((x) => <button key={x} type="button" title={iconName(x)} className={x === c.icon ? 'on' : ''} onClick={() => { up({ icon: x }); setPick(false); }}><TwIcon e={x} size={20} /></button>)}</div>}
          </div>
          <div className="pd-bd-f"><span>بأي سنة بيطلع كرته؟</span>
            <div className="pd-bd-seg wrap">{YEARS.map(([k, l]) => <button key={k} type="button" className={c.grp === k ? 'on' : ''} onClick={() => up({ grp: k })}>{l}</button>)}</div></div>
        </div>
      )}

      {tab === 'try' && (c.sections.length
        ? <div className="pd-bd-view">{c.kind === 'subject'
          ? <SubjectChallenge key={tryKey} ch={{ ...c, slug: c.slug || 'preview' }} preview loadNotes={window.pdLoadNotes} />
          : <CustomChallenge key={tryKey} ch={{ ...named(c), slug: c.slug || 'preview' }} preview loadNotes={window.pdLoadNotes} />}</div>
        : <div className="pd-bd-card"><p className="pd-bd-dim">ارفع ملف التحدي بتبويب «الملف» أول، وبعدين جرّبه هون.</p></div>)}

      {probs.length > 0 && tab !== 'try' && <div className="pd-bd-card pd-np-probs"><b><CircleAlert size={15} /> قبل النشر</b><ul>{probs.map((p) => <li key={p}>{p}</li>)}</ul></div>}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}{msg[0] === 'ok' && c.slug && <> <Link to={linkOf(c)}>{linkOf(c)} <ExternalLink size={12} /></Link></>}</p>}
      <div className="pd-bd-bar">
        <button type="button" className="pd-bd-go" disabled={busy || !(c.title || '').trim() || !c.sections.length} onClick={() => run(save, (x) => (x && x.onTrial ? 'انحفظت المسودة ✓ وتحدّث التجريب على الموقع' : 'انحفظت المسودة ✓'))}><Save size={16} /> احفظ مسودة</button>
        {admin && <button type="button" className="pd-bd-go pub" disabled={busy || probs.length > 0} title={probs.length ? 'صلّح اللي تحت «قبل النشر» أول' : ''}
          onClick={() => run(async () => { const x = await save(); await publishChallenge(x.slug); setList(await listChallenges()); }, 'انتشر ✓ بيبين كرت بصفحة التحديات')}><Send size={16} /> انشر</button>}
        <DraftHistory slug={c.slug} disabled={busy} onPick={(ch, r) => { setC({ ...fresh(), ...ch }); setMsg(['ok', `رجعت نسخة ${new Date(r.at).toLocaleString('ar-EG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}. جرّبها، وإذا عجبتك اكبس «احفظ مسودة».`]); }} />
        {/* «جرّب على الموقع» (owner, 2026-12-19): any developer, the draft in its real place for developers only */}
        <button type="button" className="pd-bd-ghost" disabled={busy || probs.length > 0} title={probs.length ? 'صلّح اللي تحت «قبل النشر» أول' : 'بتبين بمكانها بالموقع للمطورين بس'}
          onClick={() => run(async () => { const x = await save(); await trialChallenge(x.slug); setList(await listChallenges()); }, 'انحطّت للتجريب ✓ بتبين بمكانها للمطورين بس، والطلاب ما بيشوفوها')}><FlaskConical size={16} /> {c.slug && list && (list.trial || []).some((m) => m.slug === c.slug) ? 'حدّث التجريب' : 'جرّب على الموقع'}</button>
        {c.slug && list && (list.trial || []).some((m) => m.slug === c.slug) && <button type="button" className="pd-bd-ghost" disabled={busy} onClick={() => run(async () => { await untrialChallenge(c.slug); setList(await listChallenges()); }, 'انسحبت من التجريب.')}><EyeOff size={15} /> اسحبها من التجريب</button>}
        {/* «احذفها من الموقع» inside the editor too (owner, 2026-12-18: «ضايل تسوي خيار ازالة للصفحة بعد النشر، أو تحدي بعد النشر»): published ones only */}
        {admin && c.slug && list && list.live.some((m) => m.slug === c.slug) && <button type="button" className="pd-bd-ghost pd-bd-del" disabled={busy} onClick={() => drop(c)}><Trash2 size={15} /> احذفها من الموقع</button>}
        <span className="pd-bd-dim">{probs.length ? `${probs.length} شغلة قبل النشر` : 'جاهز'}</span>
      </div>
    </div>
  );
}
