import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, Download, CircleCheck, CircleX, TriangleAlert, RotateCcw, BookOpen, Info, Loader2, Link2 } from 'lucide-react';
import { downloadChalPrompt } from '@/lib/builder/chalPrompt';
import TextEditFrame from '@/components/TextEditFrame';
import { EXT_RULES, SHAPES, MUST, packZip, staticChecks, verdict, hashOf, buildDoc, siteTheme, SANDBOX, EXT_TEMPLATE, detectHooks, autoOf, linkState, okPath, END_WORDS, isChal, chalCheck, ruleText } from '@/lib/builder/extgame';

/* «لعبة من برّا الموقع» in «صانع الألعاب» (2026-12-14): the developers' rules page (ExtRules, also /dev/games?rules=1
   for every developer), and the maker's «الملف» tab (ExtFileTab): upload, pack, and check the game against EXT_RULES.
   The running checks load the game in a hidden sandboxed frame at phone width for 5 seconds (ExtCheck). */

const ICON = { ok: <CircleCheck size={16} className="ok" />, bad: <CircleX size={16} className="bad" />, warn: <TriangleAlert size={16} className="warn" /> };
const LEVEL = { must: 'لازم', should: 'يفضّل', info: 'كيف بتشتغل' };

// the uploaded file as it is saved now (owner, 2026-12-19), for a game or a challenge's original page
function downloadFile(name, text) {
  const u = URL.createObjectURL(new Blob([text], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
export function downloadTemplate(chal) {
  if (chal) { downloadChalPrompt(); return; }
  const b = new Blob([EXT_TEMPLATE], { type: 'text/html' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = chal ? 'pharmaduck-challenge.html' : 'pharmaduck-game.html'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}

export function ExtRules() {
  return (
    <div className="pd-ext-rules">
      {['must', 'should', 'info'].map((lv) => (
        <section key={lv}><h3>{LEVEL[lv]}</h3>
          <ul>{EXT_RULES.filter((r) => r[1] === lv).map(([k, , t]) => <li key={k} dir="auto">{t}</li>)}</ul>
        </section>
      ))}
      <section><h3>شو بتقدر اللعبة تنادي (pd)</h3>
        <ul className="pd-ext-api">
          <li><code>pd.score(n)</code> النتيجة خلال اللعب، بتبين فوق اللعبة.</li>
          <li><code>pd.end(n)</code> اللعبة خلصت بالنتيجة n: الموقع بيحفظ أحسن نتيجة وبيعرض لوحة المتصدرين.</li>
          <li><code>pd.save(obj)</code> و<code>pd.load()</code> حفظ تقدّم اللاعب على جهازه.</li>
          <li><code>pd.ready()</code> اللعبة جاهزة (اختياري).</li>
          <li><code>pd.theme</code> ألوان الموقع هلّق: bg، text، c، dark.</li>
        </ul>
      </section>
      <section><h3>إذا ما كتبت pd أبداً: الربط التلقائي</h3>
        <ul>
          <li>الموقع بيدوّر بكودك على متغير النتيجة (score أو points أو game.score…) وبيقراه كل نص ثانية، فبتبين النتيجة فوق اللعبة.</li>
          <li>وبيدوّر على نهاية اللعبة: دالة اسمها مثل gameOver أو endGame أو showResult (مكتوبة function أو var)، أو كلمة بتطلع بالآخر مثل «انتهت اللعبة» أو «Game Over». لما تصير، بيحفظ النتيجة وبيطلّع لوحة المتصدرين.</li>
          <li>اللي لقاه بيبين بعد الرفع، وبتقدر تغيّره إذا أسماءك غير.</li>
        </ul>
      </section>
      <section><h3>جاهز من الموقع جوّا كل لعبة</h3>
        <ul className="pd-ext-api">
          <li>الألوان: <code>var(--pd-bg)</code> <code>var(--pd-text)</code> <code>var(--pd-muted)</code> <code>var(--pd-card)</code> <code>var(--pd-line)</code> <code>var(--pd-c)</code></li>
          <li>الكلاسات: <code>.pd-wrap</code> <code>.pd-card</code> <code>.pd-title</code> <code>.pd-btn</code> <code>.pd-opt</code> (<code>.ok</code>/<code>.bad</code>) <code>.pd-chip</code> <code>.pd-hud</code> <code>.pd-bar</code> <code>.pd-ico</code></li>
          <li>خط الموقع (Readex Pro)، وdir="rtl" لحاله إذا فيها عربي.</li>
        </ul>
      </section>
      <section><h3>وين بتطلع</h3>
        <ul>
          <li>لعبة بقسم الألعاب: من «صانع الألعاب» ← «لعبة من برّا الموقع»، وبتطلع كرت بصفحة الألعاب.</li>
          <li>لعبة جوّا تحدي: من صفحة «لعبة جوّا تحدي» بلوحة المطورين. بتختار التحدي، فبيطلع بتبويباته زر «ألعاب +» فيه لعبتك.</li>
          <li>تحدي كامل: من صفحة «ارفع تحدي من برّا الموقع». الموقع بيقرا الشرح والأسئلة من ملفك وبيبنيه بنظام التحديات وشكلها (مش كلعبة)، وبيطلع كرت بالسنة اللي بتختارها.</li>
        </ul>
      </section>
      <div className="pd-bd-row">
        <button type="button" className="pd-bd-ghost" onClick={() => downloadTemplate(false)}><Download size={15} /> قالب اللعبة</button>
      </div>
    </div>
  );
}

/* runs the game hidden at phone width and reports: did it load, its errors, does it fit */
function ExtCheck({ html, auto, onDone }) {
  const frame = useRef(null);
  const [doc] = useState(() => buildDoc(html, { theme: siteTheme(), test: true, auto }));
  useEffect(() => {
    const got = { errors: [], load: false, fit: null };
    const on = (ev) => {
      if (!frame.current || ev.source !== frame.current.contentWindow) return;
      const m = ev.data; if (!m || m.pd !== 1) return;
      if (m.t === 'error' && got.errors.length < 8) got.errors.push(String(m.x || ''));
      if (m.t === 'load') got.load = true;
      if (m.t === 'fit' && m.x) got.fit = m.x;
    };
    window.addEventListener('message', on);
    const id = setTimeout(() => onDone(got), 5000);
    return () => { window.removeEventListener('message', on); clearTimeout(id); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <iframe ref={frame} className="pd-ext-probe" title="فحص" srcDoc={doc} sandbox={SANDBOX} aria-hidden="true" tabIndex={-1} />;
}

export function ExtFileTab({ g, setExt, shapeOf }) {
  const x = g.ext || {};
  const chal = isChal(g);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);      // {static, run}
  const [runKey, setRunKey] = useState(0);
  const [rules, setRules] = useState(false);
  const hash = x.html ? hashOf(x.html) : '';
  useEffect(() => { setRes(x.html ? { st: staticChecks(x.html), run: null } : null); }, [hash, runKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const file = async (f) => {
    setErr(''); setBusy(true);
    try {
      let html, files = 1, unused = [];
      if (/\.zip$/i.test(f.name)) ({ html, files, unused } = packZip(await f.arrayBuffer()));
      else if (/\.html?$/i.test(f.name)) html = await f.text();
      else throw Object.assign(new Error('type'), { code: 'type' });
      setExt({ html, files, unused, name: f.name, hash: hashOf(html), checked: '', auto: autoOf(html) });
    } catch (e) {
      setErr({ zip: 'ما قدرنا نفتح الـ zip.', noindex: 'ما لقينا index.html جوّا الـ zip.', type: 'ارفع ملف .html أو .zip.' }[e.code] || 'ما قدرنا نقرا الملف.');
    }
    setBusy(false);
  };
  // the result of every rule, the running ones once the hidden play is over
  const auto = x.auto || (x.html ? autoOf(x.html) : null);
  const hooks = useMemo(() => (x.html ? detectHooks(x.html) : null), [hash]); // eslint-disable-line react-hooks/exhaustive-deps
  const setAuto = (p) => setExt({ auto: { ...auto, ...p } });
  const all = res ? { ...res.st, ...(res.run || {}), end: linkState(x.html, auto), ...(isChal(g) ? { chal: chalCheck(x.html) } : {}), name: (g.title || '').trim() && g.icon ? ['ok'] : ['bad', chal ? 'اكتب اسمه بتبويب «الاسم والشكل».' : 'اكتب اسمها بتبويب «الاسم والشكل».'] } : null;
  const fileOk = all && res.run && MUST.filter((k) => k !== 'name').every((k) => all[k] && all[k][0] === 'ok');
  useEffect(() => { if (!res || !res.run) return; const want = fileOk ? hash : ''; if (x.checked !== want) setExt({ checked: want }); }, [res, fileOk]); // eslint-disable-line react-hooks/exhaustive-deps
  const ran = (got) => {
    const run = {};
    run.run = !got.load ? ['bad', 'ما خلصت تحميل خلال 5 ثواني.'] : got.errors.length ? ['bad', got.errors.slice(0, 3).join(' · ')] : ['ok'];
    run.fit = !got.fit ? ['warn', 'ما قدرنا نقيس.'] : got.fit.w > got.fit.vw + 2 ? ['bad', `عرضها ${got.fit.w}px على شاشة ${got.fit.vw}px.`] : ['ok'];
    if (run.fit[0] === 'warn') run.fit = ['ok'];
    setRes((r) => ({ ...r, run }));
  };
  const v = all && res.run ? verdict(all) : null;
  return (
    <div className="pd-bd-card">
      {/* the words follow the page: a whole challenge (/dev/upload/challenge) or a game (2026-12-14, owner: «ليه لما اضغط ارفع بياخدني ع صفحة ارفع لعبة») */}
      <p className="pd-bd-dim">{chal
        ? 'ارفع التحدي اللي عملته بـ HTML وJS برّا الموقع (شرح وأسئلة): ملف .html واحد، أو .zip فيه index.html وكل ملفاته. الموقع بيجمّعه بصفحة وحدة، بيفحصه، وبيشغّله معزول جوّا إطار الموقع، وبيطلع كرت بالسنة اللي بتختارها.'
        : 'ارفع لعبة عملتها بـ HTML وJS برّا الموقع: ملف .html واحد، أو .zip فيه index.html وكل ملفاتها. الموقع بيجمّعها بصفحة وحدة، بيفحصها، وبيشغّلها معزولة جوّا إطار الموقع.'}</p>
      <div className="pd-bd-row">
        <label className="pd-bd-go"><Upload size={16} /> {x.html ? 'غيّر الملف' : chal ? 'ارفع التحدي' : 'ارفع اللعبة'}<input type="file" accept=".html,.htm,.zip,text/html,application/zip" hidden onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) file(f); }} /></label>
        <button type="button" className="pd-bd-ghost" onClick={() => setRules(!rules)}><BookOpen size={15} /> {rules ? 'سكّر القوانين' : 'القوانين'}</button>
        <button type="button" className="pd-bd-ghost" onClick={() => downloadTemplate(isChal(g))}><Download size={15} /> {isChal(g) ? 'برومبت التحدي' : 'القالب'}</button>
        {x.html && <button type="button" className="pd-bd-ghost" onClick={() => downloadFile(`${(g.title || g.slug || 'page').replace(/[\\/:*?"<>|]+/g, ' ').trim()}.html`, x.html)}><Download size={15} /> حمّل الملف</button>}
      </div>
      {rules && <ExtRules />}
      {busy && <p className="pd-bd-dim"><Loader2 size={14} className="spin" /> عم نجمّع الملفات…</p>}
      {err && <p className="pd-bd-msg bad">{err}</p>}
      {x.html && <>
        <p className="pd-bd-dim">{x.name || 'اللعبة'} · {x.files || 1} ملف · {Math.round(x.html.length / 1000)} KB</p>
        {x.unused && x.unused.length > 0 && <p className="pd-bd-dim"><Info size={13} /> ملفات ما لقينا اللعبة بتستعملها (ما انضافت): {x.unused.slice(0, 5).join('، ')}{x.unused.length > 5 ? '…' : ''}</p>}
        <div className="pd-bd-f"><span>{chal ? 'شكل مساحة التحدي' : 'شكل مساحة اللعبة'}</span><div className="pd-bd-seg">{SHAPES.map(([k, l]) => <button key={k} type="button" className={(x.shape || 'tall') === k ? 'on' : ''} onClick={() => shapeOf(k)}>{l}</button>)}</div></div>
        <div className="pd-bd-f"><span>شكل الموقع</span><small>الموقع بيلبّس {chal ? 'التحدي' : 'اللعبة'} ألوانه وخطّه وبيبدّل الإيموجي بأيقونات الموقع، وبيتغيّر مع ثيم الطالب. هاد تلقائي.</small>
        </div>
        <TextEditFrame html={x.html} what={chal ? 'التحدي' : 'اللعبة'} onChange={(html) => setExt({ html, hash: hashOf(html), checked: '' })} />
        <h3 className="pd-ge-h"><Link2 size={16} /> ربط النتيجة بالموقع</h3>
        {hooks && hooks.own ? <p className="pd-bd-msg ok">اللعبة بتنادي pd بنفسها، فما في داعي للربط التلقائي.</p> : auto && <>
          <p className="pd-bd-dim">اللعبة ما بتنادي pd، فالموقع بيربط نتيجتها ونهايتها لحاله من الأسماء اللي تحت. هاد اللي لقاه بكودك، غيّره إذا غلط.</p>
          <button type="button" className={`pd-bd-switch ${auto.on ? 'on' : ''}`} aria-pressed={!!auto.on} onClick={() => setAuto({ on: !auto.on })}>الربط التلقائي: {auto.on ? 'شغّال' : 'مطفي'}</button>
          {auto.on && <>
            <label className="pd-bd-f">متغير النتيجة<small>اسم المتغير اللي فيه نقاط اللاعب، مثل score أو game.score</small>
              <input dir="ltr" list="pd-ext-vars" value={auto.score || ''} onChange={(ev) => setAuto({ score: ev.target.value.trim() })} placeholder="score" />
              <datalist id="pd-ext-vars">{(hooks ? hooks.vars : []).map((v) => <option key={v} value={v} />)}</datalist>
              {!okPath(auto.score) && <small className="pd-bd-msg bad">اكتب اسم متغير بس (حروف إنجليزي وأرقام ونقطة).</small>}</label>
            <label className="pd-bd-f">دالة نهاية اللعبة<small>الدالة اللي بتشتغل لما اللعبة تخلص، مثل gameOver (لازم تكون function أو var)</small>
              <input dir="ltr" list="pd-ext-fns" value={auto.end || ''} onChange={(ev) => setAuto({ end: ev.target.value.trim() })} placeholder="gameOver" />
              <datalist id="pd-ext-fns">{(hooks ? hooks.fns : []).map((v) => <option key={v} value={v} />)}</datalist></label>
            <label className="pd-bd-f">أو كلمة بتطلع بآخر اللعبة<small>لما تبين هالكلمة على الشاشة، الموقع بيعتبر اللعبة خلصت. وإذا جنبها رقم، بياخده النتيجة لو ما في متغير.</small>
              <input dir="auto" list="pd-ext-words" value={auto.words || ''} onChange={(ev) => setAuto({ words: ev.target.value })} placeholder="انتهت اللعبة" maxLength={60} />
              <datalist id="pd-ext-words">{[...new Set([...(hooks ? hooks.words : []), ...END_WORDS])].map((v) => <option key={v} value={v} />)}</datalist></label>
            <p className="pd-bd-dim">جرّبها بتبويب «جرّب»: لازم تشوف النتيجة فوق اللعبة بتتغيّر وإنت بتلعب، وبالآخر كرت النتيجة.</p>
          </>}
        </>}
        <h3 className="pd-ge-h">الفحص</h3>
        {res && !res.run && <><p className="pd-bd-dim"><Loader2 size={14} className="spin" /> عم نشغّلها 5 ثواني بعرض جوال…</p><ExtCheck key={`${hash}-${runKey}`} html={x.html} auto={auto} onDone={ran} /></>}
        {all && (
          <ul className="pd-ext-checks">
            {EXT_RULES.filter((r) => r[1] !== 'info' && (r[0] !== 'chal' || isChal(g))).map(([k, lv]) => { const r = all[k]; const st = r ? r[0] : 'wait'; return (
              <li key={k} className={st}>
                {ICON[st] || <Loader2 size={16} className="spin" />}
                <div><span>{ruleText(k, chal)}</span>{r && r[1] && <small dir="auto">{r[1]}</small>}{lv === 'should' && <em>يفضّل</em>}</div>
              </li>
            ); })}
          </ul>
        )}
        {v && <p className={`pd-bd-msg ${v.ok ? 'ok' : 'bad'}`}>{v.ok ? (v.warn.length ? `${chal ? 'جاهز' : 'جاهزة'} للنشر، ومعها ${v.warn.length} ملاحظة.` : `${chal ? 'جاهز' : 'جاهزة'} للنشر.`) : `في ${v.bad.length} شغلة لازم تتصلّح قبل النشر.`}</p>}
        {res && res.run && <button type="button" className="pd-bd-ghost sm" onClick={() => setRunKey(runKey + 1)}><RotateCcw size={14} /> افحص كمان مرة</button>}
      </>}
    </div>
  );
}
