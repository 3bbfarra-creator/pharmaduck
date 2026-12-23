import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Upload, Download, Eye, Palette, Save, Send, CircleAlert, ExternalLink, BookOpen, Info, CircleCheck, CircleX, PanelsTopLeft, Paintbrush, Trash2, FlaskConical, EyeOff } from 'lucide-react';
import { useTw, TwIcon } from '@/lib/tweaks';
import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { listChallenges, getChallenge, saveChallenge, publishChallenge, unpublishChallenge, discardChallenge, trialChallenge, untrialChallenge, linkOf } from '@/lib/devchal';
import { withShare, linkFor } from '@/lib/builder/cover';
import ShareBox from '@/components/ShareBox';
import DraftHistory from '@/components/DraftHistory';
import TextEditFrame from '@/components/TextEditFrame';
import { slugOf, hash } from '@/lib/builder/rules';
import { packZip, staticChecks, hashOf } from '@/lib/builder/extgame';
import { pageChecks, readAch, XP_GROUPS, XP_RULES, XP_API, XP_TEMPLATE, XP_MAX, isXp, XP_PLACES, isMenuGrp, placeOf } from '@/lib/builder/xpage';
import { REWARD_CAP } from '@/lib/xpDoors';
import XPage from '@/components/XPage';

/* «صفحة من برّا» (/dev/upload/page, owner 2026-12-14): a developer uploads a page made outside the site (.html, or .zip with
   index.html), the site checks it (lib/builder/xpage.js pageChecks), the developer names it, picks where its card shows and
   tries it here as a student would; then saves a draft, and the owner publishes it (slug «x-…», ch.kind 'xpage'). */

const CACHE = 'pd_xpup_cache';
const TABS = [['file', 'الملف', Upload], ['look', 'الاسم والمكان', Palette], ['try', 'جرّب', Eye]];
const ERR = { link: 'هالرابط مستعمل لإشي تاني أو مش زابط. غيّره بخانة «الرابط».', dev: 'هالحساب مش من المطورين.', admin: 'النشر لصاحب الموقع بس.', big: 'الصفحة كبيرة كثير (أكثر من 1.8 MB).', bad: 'في معلومة ناقصة (الاسم؟).' };
const errText = (e) => ERR[(e && (e.code || e.message)) || ''] || 'ما زبط، تأكد من النت وجرّب كمان مرة.';
const slugFor = (c) => c.slug || ('x-' + (slugOf(c.en) || hash(c.title || String(Date.now())).toLowerCase().replace(/[^a-z0-9]/g, ''))).slice(0, 40).replace(/-+$/, '');
const fresh = () => ({ slug: '', kind: 'xpage', title: '', en: '', sub: '', icon: '📘', grp: 'pgm', skin: true, html: '', hash: '', ach: [], up: null });
const ICO = { ok: CircleCheck, warn: Info, bad: CircleX };

function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/html' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function Rules() {
  return (
    <div className="pd-xp-rules">
      <ul className="pd-ext-checks">{XP_RULES.map(([k, t]) => { const I = k === 'must' ? CircleAlert : k === 'should' ? Info : CircleCheck; return <li key={t} className={k === 'must' ? 'bad' : k === 'should' ? 'warn' : 'ok'}><I size={16} /><div><span>{t}</span></div></li>; })}</ul>
      <h3 className="pd-ge-h">شو بتقدر الصفحة تطلب من الموقع</h3>
      <ul className="pd-xp-api">{XP_API.map(([a, b]) => <li key={a}><code dir="ltr">{a}</code><span>{b}</span></li>)}</ul>
    </div>
  );
}

export default function XPageUploadPage() {
  const { dev, admin } = useTw();
  const [c, setC] = useState(() => { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch { return null; } });
  const [tab, setTab] = useState('file');
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [rules, setRules] = useState(false);
  const [pick, setPick] = useState(false);
  const [tryKey, setTryKey] = useState(0);
  useEffect(() => { try { if (c) localStorage.setItem(CACHE, JSON.stringify(c)); else localStorage.removeItem(CACHE); } catch { /* full */ } }, [c]);
  // the list is read again every time it shows, so a page just saved as a draft is in «مسودات» (owner, 2026-12-17)
  useEffect(() => { if (dev && !c) listChallenges().then(setList).catch(() => setList({ live: [], draft: [] })); }, [dev, !c]); // eslint-disable-line react-hooks/exhaustive-deps
  // ?open=<slug>: a draft opened from «المسودات» in the panel
  const [qs] = useSearchParams();
  const want = qs.get('open');
  useEffect(() => {
    if (!dev || !want || (c && c.slug === want)) return;
    if (c && !window.confirm('عندك صفحة مفتوحة. تفتح المسودة مكانها؟ اللي ما حفظته منها بيروح.')) return;
    getChallenge(want, true).then((j) => { setC({ ...fresh(), ...j.ch }); setTab('file'); }).catch(() => setMsg(['bad', 'ما لقينا هالمسودة.']));
  }, [dev, want]); // eslint-disable-line react-hooks/exhaustive-deps
  const checks = useMemo(() => (c && c.html ? pageChecks(c.html, staticChecks) : []), [c && c.html]); // eslint-disable-line react-hooks/exhaustive-deps
  const probs = useMemo(() => {
    if (!c) return [];
    const out = [];
    if (!c.html) out.push('ارفع ملف الصفحة.');
    checks.filter((x) => x[2][0] === 'bad').forEach((x) => out.push(`${x[1]}: ${x[2][1] || ''}`));
    if (!(c.title || '').trim()) out.push('اكتب اسم الصفحة (تبويب «الاسم والمكان»).');
    if (!linkFor(c)) out.push('اكتب رابط الصفحة بالإنجليزي (تبويب «الاسم والمكان»).');
    return out;
  }, [c, checks]);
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
      if (html.length > XP_MAX) throw Object.assign(new Error('big'), { code: 'big' });
      const a = readAch(html);
      const t = (/<title>([^<]{1,80})<\/title>/i.exec(html) || [])[1] || '';
      setC((x) => ({ ...x, html, hash: hashOf(html), ach: a.list, title: x.title || t.trim(), up: { name: f.name, files, size: html.length } }));
    } catch (e) {
      setErr({ zip: 'ما قدرنا نفتح الـ zip.', noindex: 'ما لقينا index.html جوّا الـ zip.', type: 'ارفع ملف .html أو .zip.', big: 'الملف أكبر من 1.7 MB.' }[e.code] || 'ما قدرنا نقرا الملف.');
    }
  };
  const save = async () => { const { up: u, ...rest } = c; const x = await withShare({ ...rest, kind: 'xpage', slug: slugFor(c), up: u ? { name: u.name } : null }, 'صفحة'); const sr = await saveChallenge(x); setC({ ...c, slug: x.slug, link: x.link, cover: x.cover }); return Object.defineProperty(x, 'onTrial', { value: !!(sr && sr.trial) }); };

  /* ---------- the list ---------- */
  if (!c) {
    const items = (l) => (l || []).filter(isXp);
    return (
      <div className="pd-bd" dir="rtl">
        <Helmet><title>صفحة من برّا | PharmaDuck</title></Helmet>
        <h1>صفحة من برّا</h1>
        <p className="pd-bd-dim">صمّم صفحة برّا الموقع (مؤقت دراسة، قنوات يوتيوب، أي فكرة جديدة) وارفعها هون. الموقع بيفحصها، بيلبّسها ألوانه وأزراره، وبيربطها بحساب الطالب: الحفظ، الإنجازات، المواد، مؤقت الدراسة، وفيديوهات يوتيوب. صاحب الموقع بيراجعها وبينشرها.</p>
        <div className="pd-bd-row">
          <button type="button" className="pd-bd-go" onClick={() => { setC(fresh()); setTab('file'); }}><Upload size={16} /> ارفع صفحة جديدة</button>
          <button type="button" className="pd-bd-ghost" onClick={() => download('pharmaduck-page.html', XP_TEMPLATE)}><Download size={15} /> حمّل القالب</button>
          <button type="button" className="pd-bd-ghost" onClick={() => setRules(!rules)}><BookOpen size={15} /> {rules ? 'سكّر' : 'القوانين'}</button>
        </div>
        {rules && <div className="pd-bd-card"><Rules /></div>}
        {list === null && <p className="pd-bd-dim">لحظة…</p>}
        {list && items(list.draft).length > 0 && <><h2>مسودات</h2><ul className="pd-bd-list">{items(list.draft).map((m) => <li key={'d' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {m.by}</small></span></button></li>)}</ul></>}
        {/* «للتجريب» (owner, 2026-12-19): on the site for developers only */}
        {list && items(list.trial || []).length > 0 && <><h2>للتجريب <small className="pd-bd-dim">بتبين للمطورين بس</small></h2><ul className="pd-bd-list">{items(list.trial || []).map((m) => <li key={'t' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {linkOf(m)} · {m.by}</small></span></button><button type="button" className="pd-bd-ic" disabled={busy} aria-label="اسحبها من التجريب" title="اسحبها من التجريب" onClick={() => run(async () => { await untrialChallenge(m.slug); setList(await listChallenges()); }, 'انسحبت من التجريب.')}><EyeOff size={15} /></button></li>)}</ul></>}
        {list && items(list.live).length > 0 && <><h2>منشورة</h2><ul className="pd-bd-list">{items(list.live).map((m) => <li key={'l' + m.slug}><button type="button" onClick={() => open(m.slug, false)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {linkOf(m)}</small></span></button>{admin && <button type="button" className="pd-bd-ic" disabled={busy} aria-label="احذفها" title="احذفها من الموقع" onClick={() => drop(m)}><Trash2 size={15} /></button>}</li>)}</ul></>}
        {list && !items(list.draft).length && !items(list.live).length && <p className="pd-bd-dim">لسا ما في صفحات مرفوعة.</p>}
        {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
      </div>
    );
  }

  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>{`${c.title || 'صفحة جديدة'} | صفحة من برّا`}</title></Helmet>
      <div className="pd-bd-head">
        <button type="button" className="pd-bd-ghost" onClick={() => window.confirm('ترجع للقائمة؟ الشغل بيضل محفوظ بس إذا حفظته مسودة.') && setC(null)}>← رجوع</button>
        <b><TwIcon e={c.icon} size={16} /> {c.title || 'صفحة جديدة من برّا'}</b>
      </div>
      <nav className="pd-bd-steps">{TABS.map(([k, l, I]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => { setTab(k); if (k === 'try') setTryKey(tryKey + 1); }}><span><I size={14} /></span>{l}</button>)}</nav>

      {tab === 'file' && (
        <div className="pd-bd-card">
          <p className="pd-bd-dim">ارفع الصفحة (.html أو .zip فيه index.html وكل ملفاتها). ابدأ من القالب إذا بدك: فيه مؤقت دراسة بيستعمل كل اللي الموقع بيعطيه.</p>
          <div className="pd-bd-row">
            <label className="pd-bd-go"><Upload size={16} /> {c.html ? 'غيّر الملف' : 'ارفع الصفحة'}<input type="file" accept=".html,.htm,.zip,text/html,application/zip" hidden onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) file(f); }} /></label>
            <button type="button" className="pd-bd-ghost" onClick={() => download('pharmaduck-page.html', XP_TEMPLATE)}><Download size={15} /> حمّل القالب</button>
            {/* (owner, 2026-12-19: «ما بتقدر تظهر الملف المرفوع بصفحة من برا بلوحة المطورين؟»): the page's own file as it is saved now */}
            {c.html && <button type="button" className="pd-bd-ghost" onClick={() => download(`${(c.title || c.slug || 'page').replace(/[\\/:*?"<>|]+/g, ' ').trim()}.html`, c.html)}><Download size={15} /> حمّل الملف</button>}
            <button type="button" className="pd-bd-ghost" onClick={() => setRules(!rules)}><BookOpen size={15} /> {rules ? 'سكّر' : 'القوانين'}</button>
          </div>
          {rules && <Rules />}
          {err && <p className="pd-bd-msg bad">{err}</p>}
          {c.html && (
            <>
              <h3 className="pd-ge-h"><CircleCheck size={16} /> الفحص{c.up && c.up.name ? <small dir="auto"> · {c.up.name}</small> : null}</h3>
              <ul className="pd-ext-checks">{checks.map(([k, l, [st, why]]) => { const I = ICO[st] || Info; return <li key={k} className={st}><I size={16} className={st} /><div><span>{l}</span>{why && <small>{why}</small>}</div></li>; })}</ul>
              <div className="pd-bd-f"><span>شكل الموقع</span><small><Paintbrush size={13} /> تلقائي: الموقع بيغيّر ألوان الصفحة وأزرارها وخطّها لألوان الموقع، وبيبدّل الإيموجي بأيقونات الموقع، وبتتغيّر مع ثيم الطالب.</small>
              </div>
              <TextEditFrame html={c.html} what="الصفحة" onChange={(html) => setC((x) => ({ ...x, html, hash: hashOf(html) }))} />
            </>
          )}
        </div>
      )}

      {tab === 'look' && (
        <div className="pd-bd-card">
          <label className="pd-bd-f">اسم الصفحة<input value={c.title} onChange={(ev) => up({ title: ev.target.value })} placeholder="مثلاً: جلسة دراسة" /></label>
          <label className="pd-bd-f">بالإنجليزي<input dir="ltr" value={c.en} onChange={(ev) => up({ en: ev.target.value })} placeholder="Study tracker" /></label>
          <label className="pd-bd-f">سطر تحت الاسم<input value={c.sub || ''} onChange={(ev) => up({ sub: ev.target.value })} placeholder="مثلاً: اختار المادة وشغّل المؤقت" /></label>
          <ShareBox c={c} up={up} kind="صفحة" />
          <div className="pd-bd-f"><span>الأيقونة</span>
            <button type="button" className="pd-bd-icon" onClick={() => setPick(!pick)}><TwIcon e={c.icon} size={24} /><small>{iconName(c.icon) || ''}</small></button>
            {pick && <div className="pd-bd-icons">{ICON_CHOICES.map((x) => <button key={x} type="button" title={iconName(x)} className={x === c.icon ? 'on' : ''} onClick={() => { up({ icon: x }); setPick(false); }}><TwIcon e={x} size={20} /></button>)}</div>}
          </div>
          <div className="pd-bd-f"><span><PanelsTopLeft size={14} /> وين بيطلع رابطها؟</span>
            <div className="pd-bd-seg wrap">{XP_GROUPS.map(([k, l]) => <button key={k} type="button" className={(k === 'pgm' ? isMenuGrp(c.grp) : c.grp === k) ? 'on' : ''} onClick={() => up({ grp: k === 'pgm' && isMenuGrp(c.grp) ? c.grp : k })}>{l}</button>)}</div></div>
          {isMenuGrp(c.grp) && (
            <label className="pd-bd-f">وين بالقائمة؟<small>فوق ولا تحت: السطر بيطلع بالمكان اللي بتختاره.</small>
              <select value={placeOf(c.grp)[0]} onChange={(ev) => up({ grp: ev.target.value === 'games' ? 'pgm' : 'pgm:' + ev.target.value })}>
                {XP_PLACES.map(([k, , l]) => <option key={k} value={k}>{l}</option>)}
              </select></label>
          )}
          {admin && (
            <div className="pd-bd-f"><span>جائزة MegaDuck (لصاحب الموقع)</span>
              <small>{`لما الصفحة تنادي pd.reward() الطالب بياخد هالكمية، مش اللي الصفحة بتطلبه. أكثر إشي ${REWARD_CAP.coins} عملة و${REWARD_CAP.clicks} نقرة و${REWARD_CAP.times} مرات باليوم. صفر = ما في جائزة.`}</small>
              <div className="pd-bd-row">
                {[['coins', 'عملات MegaDuck', REWARD_CAP.coins], ['clicks', 'نقرات أن تكون صيدلياً', REWARD_CAP.clicks], ['times', 'كم مرة باليوم', REWARD_CAP.times]].map(([k, l, m]) => (
                  <label key={k} className="pd-bd-f sm">{l}<input type="number" min="0" max={m} inputMode="numeric" value={(c.reward && c.reward[k]) || 0}
                    onChange={(ev) => up({ reward: { ...(c.reward || {}), [k]: Math.max(0, Math.min(m, Math.floor(+ev.target.value || 0))) } })} /></label>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'try' && (c.html
        ? <div className="pd-bd-view"><XPage key={tryKey} ch={{ ...c, slug: 'preview' }} preview /></div>
        : <div className="pd-bd-card"><p className="pd-bd-dim">ارفع الصفحة بتبويب «الملف» أول، وبعدين جرّبها هون.</p></div>)}

      {probs.length > 0 && tab !== 'try' && <div className="pd-bd-card pd-np-probs"><b><CircleAlert size={15} /> قبل النشر</b><ul>{probs.map((p) => <li key={p}>{p}</li>)}</ul></div>}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}{msg[0] === 'ok' && c.slug && <> <Link to={linkOf(c)}>{linkOf(c)} <ExternalLink size={12} /></Link></>}</p>}
      <div className="pd-bd-bar">
        <button type="button" className="pd-bd-go" disabled={busy || !(c.title || '').trim() || !c.html} onClick={() => run(save, (x) => (x && x.onTrial ? 'انحفظت المسودة ✓ وتحدّث التجريب على الموقع' : 'انحفظت المسودة ✓'))}><Save size={16} /> احفظ مسودة</button>
        {admin && <button type="button" className="pd-bd-go pub" disabled={busy || probs.length > 0} title={probs.length ? 'صلّح اللي تحت «قبل النشر» أول' : ''}
          onClick={() => run(async () => { const x = await save(); await publishChallenge(x.slug); setList(await listChallenges()); }, isMenuGrp(c.grp) ? `انتشرت ✓ بتبين بالقائمة (${placeOf(c.grp)[2]})` : c.grp === 'pgg' ? 'انتشرت ✓ بتبين بصفحة الألعاب' : c.grp === 'pgh' ? 'انتشرت ✓ بتبين بالرئيسية' : 'انتشرت ✓')}><Send size={16} /> انشر</button>}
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
