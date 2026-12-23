import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Save, Send, Eye, Pencil, SlidersHorizontal, Palette, Gamepad2, CircleAlert, ExternalLink, Store, Timer, Search, FlaskConical, Route, Swords, RotateCcw, Sparkles, ImagePlus, Trash2, Type, Upload, BookOpen, Download, EyeOff } from 'lucide-react';
import { useTw, TwIcon } from '@/lib/tweaks';
import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { listChallenges, getChallenge, saveChallenge, publishChallenge, unpublishChallenge, discardChallenge, trialChallenge, untrialChallenge, linkOf } from '@/lib/devchal';
import { withShare, linkFor } from '@/lib/builder/cover';
import ShareBox from '@/components/ShareBox';
import DraftHistory from '@/components/DraftHistory';
import { slugOf, hash } from '@/lib/builder/rules';
import { ENGINES, engineOf, newGame, problemsOf, roundsOf, badLines, isGame, COLORS, LEVELS, THEMES, BTNS, FONTS, WORDS, ADDONS, addFits, addOf, lookOf, picKeys, picFile, picOk, sizeOf, GAME_MAX, HEX_RE, EXT_ENGINE } from '@/lib/builder/engines';
import { PLACES, XG_TARGETS } from '@/lib/builder/extgame';
import { ExtFileTab, ExtRules, downloadTemplate } from '@/components/ExtMaker';
import GameEngine from '@/components/GameEngine';

/* «صانع الألعاب» (owner, 2026-12-13): /dev/games. A developer picks one of the six engines (lib/builder/engines.js),
   writes its content, sets time, level, points and look, tries it, and saves a draft; the owner publishes it as a card
   on /games (grp 'pgg', played at /c/<slug> by components/GameEngine.jsx). No code is uploaded. While it is still being
   Open to every developer (owner, 2026-12-14: «شوف اذا في قيود عالمطورين زي رسالة لسا قيد التطوير وارفعها»); only publishing stays with the owner. The work in progress stays on this device.
   «الشكل» and «الإضافات» (owner, 2026-12-14): the look tab sets the theme, colour, background, character, buttons,
   text size, motion, sounds and every text the player reads; the add-ons tab turns on what every engine can add
   (explanations, hints, a picture per item, levels, a boss round, streaks, a leaderboard). Pictures are made small on
   the device (picFile) and live inside the game, so the size line shows how much of the 1.75 MB is used. */

const CACHE = 'pd_gamemaker_cache';
/* three pages on one maker (owner, 2026-12-14: «ارفع تحدي من برّا الموقع خليه صفحة لحاله، او لعبة جوّا تحدي برضو»):
   /dev/games the games of /games (engines, or an uploaded one), /dev/upload/challenge a whole challenge uploaded from
   outside (a card in a year), /dev/upload/game a game uploaded into a challenge («ألعاب +»). Each lists only its own. */
const MODES = {
  games: { title: 'صانع الألعاب', places: ['pgg'] },
  // a whole challenge is not a game any more: /dev/upload/challenge is pages/ChalUploadPage.jsx (2026-12-14)
  xg: { title: 'لعبة جوّا تحدي', places: ['pgx'], what: 'لعبة',
    intro: 'لعبة عملتها بـ HTML برّا الموقع لمادة معيّنة: ارفعها، اختار التحدي، والموقع بيحطلها زر «ألعاب +» بتبويبات هالتحدي. الطالب بيلعبها فوق التحدي وبيرجع لمكانه.' },
};
const ICONS = { Store, Timer, Search, FlaskConical, Route, Swords, Upload };
const ERR = { link: 'هالرابط مستعمل لإشي تاني أو مش زابط. غيّره بخانة «الرابط».', dev: 'هالحساب مش من المطورين.', admin: 'النشر لصاحب الموقع بس.', big: 'اللعبة كبيرة كثير (أكثر من 1.8 MB).', bad: 'في معلومة ناقصة (الاسم؟).' };
const errText = (e) => ERR[(e && (e.code || e.message)) || ''] || 'ما زبط، تأكد من النت وجرّب كمان مرة.';
const TABS = [['content', 'المحتوى', Pencil], ['set', 'الإعدادات', SlidersHorizontal], ['look', 'الشكل', Palette], ['add', 'الإضافات', Sparkles], ['try', 'جرّب', Eye]];
const kb = (n) => Math.max(1, Math.round(n / 1000));
// «لعبة من برّا الموقع» (2026-12-14): its file, its name and look, and trying it
const EXT_TABS = [['file', 'الملف', Upload], ['look', 'الاسم والشكل', Palette], ['try', 'جرّب', Eye]];
const firstTab = (engine) => (engine === 'html' ? 'file' : 'content');
const slugFor = (g) => g.slug || ('g-' + (slugOf(g.en) || hash(g.title || String(Date.now())).toLowerCase().replace(/[^a-z0-9]/g, ''))).slice(0, 40).replace(/-+$/, '');
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));

/* one picture: upload from the device (made small), or an https link; ✕ takes it away */
function PicField({ value, onChange, max, label }) {
  const [link, setLink] = useState('');
  const [err, setErr] = useState('');
  const file = async (f) => { setErr(''); try { onChange(await picFile(f, max)); } catch { setErr('ما قدرنا نقرأ هالصورة. جرّب صورة PNG أو JPG.'); } };
  return (
    <div className="pd-ge-picf">
      {value ? <img src={value} alt="" /> : <span className="none"><ImagePlus size={20} /></span>}
      <div className="pd-bd-grow">
        {label && <b dir="auto">{label}</b>}
        <div className="pd-bd-row">
          <label className="pd-bd-ghost sm"><ImagePlus size={14} /> {value ? 'غيّرها' : 'ارفع صورة'}<input type="file" accept="image/*" hidden onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) file(f); }} /></label>
          {value && <button type="button" className="pd-bd-ghost sm" onClick={() => onChange('')}><Trash2 size={14} /> شيلها</button>}
        </div>
        {!value && <div className="pd-bd-row"><input dir="ltr" className="t" value={link} placeholder="أو حط رابط https://…" onChange={(ev) => setLink(ev.target.value)} />
          <button type="button" className="pd-bd-ghost sm" disabled={!picOk(link.trim())} onClick={() => { onChange(link.trim()); setLink(''); }}>حط الرابط</button></div>}
        {err && <small className="pd-bd-msg bad">{err}</small>}
      </div>
    </div>
  );
}

export default function GameMakerPage({ mode = 'games' }) {
  const M = MODES[mode] || MODES.games;
  const KEY = mode === 'games' ? CACHE : `${CACHE}_${mode}`;
  const { dev, admin } = useTw();
  const [g, setG] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } });
  const [tab, setTab] = useState('content');
  const [mine, setMine] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState(false);
  const [tryKey, setTryKey] = useState(0);
  useEffect(() => { try { if (g) localStorage.setItem(KEY, JSON.stringify(g)); else localStorage.removeItem(KEY); } catch { /* full */ } }, [g]); // eslint-disable-line react-hooks/exhaustive-deps
  // the list is read again every time it shows, so a game just saved as a draft is in «مسودات» (owner, 2026-12-17)
  useEffect(() => { if (dev && !g) listChallenges().then(setMine).catch(() => setMine({ live: [], draft: [] })); }, [dev, !g]); // eslint-disable-line react-hooks/exhaustive-deps
  const probs = useMemo(() => (g ? [...problemsOf(g), ...(linkFor(g) ? [] : ['اكتب الرابط بالإنجليزي (تبويب الشكل).'])] : []), [g]);
  const [qs] = useSearchParams();
  // /dev/games?open=<slug>: a draft opened from «المسودات» in the panel
  const want = qs.get('open');
  useEffect(() => {
    if (!dev || !want || (g && g.slug === want)) return;
    if (g && !window.confirm('عندك لعبة مفتوحة. تفتح المسودة مكانها؟ اللي ما حفظته منها بيروح.')) return;
    getChallenge(want, true).then((j) => { setG({ ...newGame(j.ch.engine), ...j.ch }); setTab(firstTab(j.ch.engine)); }).catch(() => setMsg(['bad', 'ما لقينا هالمسودة.']));
  }, [dev, want]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!dev) return <Navigate to="/" replace />;
  // the rules of games made outside the site: open to every developer, so they can get a game ready
  if (qs.get('rules')) return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>قوانين الألعاب من برّا الموقع | PharmaDuck</title></Helmet>
      <h1>قوانين الألعاب من برّا الموقع</h1>
      <p className="pd-bd-dim">لعبة عملتها بـ HTML وJS برّا الموقع بتنضاف لقسم الألعاب إذا مشيت على هالقوانين. الموقع بيفحص كل «لازم» لحاله وما بيخلّي اللعبة تنتشر لحد ما تزبط، و«يفضّل» بتطلع ملاحظات لصاحب الموقع.</p>
      <div className="pd-bd-card"><ExtRules /></div>
      <Link to="/dev" className="pd-bd-ghost">ارجع للوحة المطورين</Link>
    </div>
  );
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { const r = await fn(); if (ok) setMsg(['ok', typeof ok === 'function' ? ok(r) : ok]); } catch (e) { setMsg(['bad', errText(e)]); } setBusy(false); };
  const open = (slug, draft) => run(async () => { const j = await getChallenge(slug, draft); setG({ ...newGame(j.ch.engine), ...j.ch }); setTab(firstTab(j.ch.engine)); });
  // «احذفها» (owner, 2026-12-17: «بتسوي زر اذا بدي احذف شي»): off the site and gone, draft included. The owner only.
  const drop = (m) => { if (!window.confirm(`تحذف «${m.title || m.slug}» من الموقع؟ بتختفي عن الطلاب وما بترجع (حتى المسودة بتنمسح).`)) return;
    run(async () => { await unpublishChallenge(m.slug).catch(() => {}); await discardChallenge(m.slug).catch(() => {}); await untrialChallenge(m.slug).catch(() => {}); if (g && g.slug === m.slug) setG(null); setMine(await listChallenges()); }, `انحذفت «${m.title || m.slug}».`); };
  const up = (p) => setG((x) => ({ ...x, ...p }));
  const upSet = (p) => setG((x) => ({ ...x, set: { ...x.set, ...p } }));
  const upText = (k, v) => setG((x) => ({ ...x, text: { ...x.text, [k]: v } }));
  const upLook = (p) => setG((x) => ({ ...x, look: { ...(x.look || {}), ...p } }));
  const upWord = (k, v) => setG((x) => ({ ...x, words: { ...(x.words || {}), [k]: v } }));
  const upAdd = (p) => setG((x) => ({ ...x, add: { ...(x.add || {}), ...p } }));
  const setExt = (p) => setG((x) => ({ ...x, ext: { ...(x.ext || {}), ...p } }));
  const setPic = (k, u) => setG((x) => { const pics = { ...(x.pics || {}) }; if (u) pics[k] = u; else delete pics[k]; return { ...x, pics }; });

  /* ---------- start: pick an engine, or open a game already made ---------- */
  if (!g) {
    const games = (l) => (l || []).filter((m) => isGame(m) && M.places.includes(m.grp || 'pgg'));
    const lists = <>
      {mine === null && <p className="pd-bd-dim">لحظة…</p>}
      {mine && games(mine.draft).length > 0 && <><h2>مسودات</h2><ul className="pd-bd-list">{games(mine.draft).map((m) => <li key={'d' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {m.by}</small></span></button></li>)}</ul></>}
      {/* «للتجريب» (owner, 2026-12-19): on the site for developers only */}
        {mine && games(mine.trial || []).length > 0 && <><h2>للتجريب <small className="pd-bd-dim">بتبين للمطورين بس</small></h2><ul className="pd-bd-list">{games(mine.trial || []).map((m) => <li key={'t' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {linkOf(m)} · {m.by}</small></span></button><button type="button" className="pd-bd-ic" disabled={busy} aria-label="اسحبها من التجريب" title="اسحبها من التجريب" onClick={() => run(async () => { await untrialChallenge(m.slug); setMine(await listChallenges()); }, 'انسحبت من التجريب.')}><EyeOff size={15} /></button></li>)}</ul></>}
        {mine && games(mine.live).length > 0 && <><h2>منشورة</h2><ul className="pd-bd-list">{games(mine.live).map((m) => <li key={'l' + m.slug}><button type="button" onClick={() => open(m.slug, false)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {linkOf(m)}</small></span></button>{admin && <button type="button" className="pd-bd-ic" disabled={busy} aria-label="احذفها" title="احذفها من الموقع" onClick={() => drop(m)}><Trash2 size={15} /></button>}</li>)}</ul></>}
      {mine && !games(mine.draft).length && !games(mine.live).length && mode !== 'games' && <p className="pd-bd-dim">لسا ما في إشي هون.</p>}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
    </>;
    if (mode !== 'games') return (
      <div className="pd-bd" dir="rtl">
        <Helmet><title>{M.title} | PharmaDuck</title></Helmet>
        <h1>{M.title}</h1>
        <p className="pd-bd-dim">{M.intro}</p>
        <div className="pd-bd-row">
          <button type="button" className="pd-bd-go" onClick={() => { setG({ ...newGame('html'), grp: M.places[0], ...(M.chal ? { icon: '📘' } : {}) }); setTab('file'); }}><Upload size={16} /> {M.chal ? 'ارفع تحدي جديد' : 'ارفع لعبة جديدة'}</button>
          <button type="button" className="pd-bd-ghost" onClick={() => downloadTemplate(!!M.chal)}><Download size={15} /> {M.chal ? 'برومبت التحدي' : 'قالب اللعبة'}</button>
          <Link to="?rules=1" className="pd-bd-ghost"><BookOpen size={15} /> القوانين</Link>
        </div>
        {lists}
      </div>
    );
    return (
      <div className="pd-bd" dir="rtl">
        <Helmet><title>صانع الألعاب | PharmaDuck</title></Helmet>
        <h1>صانع الألعاب</h1>
        <p className="pd-bd-dim">اختار محرّك، اكتب المحتوى، وحدد الوقت والصعوبة والنقاط والشكل. كل محرّك بيطلع منه ألعاب كثير بس بتغيير المحتوى. اللعبة المنشورة بتطلع كرت بقسم الألعاب.</p>
        <div className="pd-ge-engines">
          {/* the owner, 2026-12-14: «ارفع زر لعبة من برا الموقع … وخليه أول واحد» */}
          <button type="button" className="ext" onClick={() => { setG(newGame('html')); setTab('file'); }}>
            <span className="ic"><Upload size={22} /></span><b>{EXT_ENGINE.name}</b><small>{EXT_ENGINE.sub}</small><em>{EXT_ENGINE.ideas}</em>
          </button>
          {ENGINES.map((e) => { const Ic = ICONS[e.icon]; return (
            <button key={e.id} type="button" onClick={() => { setG(newGame(e.id)); setTab('content'); }}>
              <span className="ic"><Ic size={22} /></span><b>{e.name}</b><small>{e.sub}</small><em>{e.ideas}</em>
            </button>
          ); })}
        </div>
        <p className="pd-bd-dim"><Link to="/dev/games?rules=1"><BookOpen size={13} /> قوانين الألعاب من برّا الموقع</Link> · تحدي كامل من برّا: <Link to="/dev/upload/challenge">صفحته</Link> · لعبة جوّا تحدي: <Link to="/dev/upload/game">صفحتها</Link></p>
        {lists}
      </div>
    );
  }

  const e = engineOf(g.engine), Ic = ICONS[e.icon];
  const n = roundsOf(g).length, bad = badLines(g);
  const L = lookOf(g), A = addOf(g), size = sizeOf(g);
  const sizeLine = <p className={`pd-bd-dim pd-ge-size ${size > GAME_MAX ? 'bad' : ''}`}>{M.chal ? 'حجم التحدي' : 'حجم اللعبة'} مع الصور: {kb(size)} KB من {kb(GAME_MAX)} KB</p>;
  // pictures of lines that are no longer in the content are left out, so they don't fill the game
  const keep = (pics) => { const ks = picKeys(g), o = {}; Object.entries(pics || {}).forEach(([k, u]) => { if (ks.includes(k) && picOk(u)) o[k] = u; }); return o; };
  // «وين بتبين» (2026-12-14): an uploaded game can be on /games, inside a challenge ('pgx' + for) or a whole challenge ('pgy…')
  const place = e.id === 'html' ? (M.places.includes(g.grp) ? g.grp : M.places[0]) : 'pgg';
  const save = async () => { const x = await withShare({ ...g, slug: slugFor(g), grp: place, kind: 'game', pics: keep(g.pics), ...(place === 'pgx' ? {} : { for: '' }) }, M.chal ? 'تحدي' : 'لعبة'); const sr = await saveChallenge(x); setG(x); return Object.defineProperty(x, 'onTrial', { value: !!(sr && sr.trial) }); };
  const builtChs = ((mine && mine.live) || []).filter((m) => !/^pg/.test(m.grp || '') || /^pgy/.test(m.grp)).filter((m) => m.slug !== g.slug);
  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>{`${g.title || e.name} | ${M.title}`}</title></Helmet>
      <div className="pd-bd-head">
        <button type="button" className="pd-bd-ghost" onClick={() => window.confirm('ترجع للقائمة؟ الشغل بيضل محفوظ بس إذا حفظته مسودة.') && setG(null)}>← رجوع</button>
        <b><Ic size={16} /> {g.title || (mode === 'chal' ? 'تحدي جديد من برّا الموقع' : mode === 'xg' ? 'لعبة جديدة جوّا تحدي' : e.name)}</b>
      </div>
      <nav className="pd-bd-steps">{(e.id === 'html' ? EXT_TABS : TABS).map(([k, l, I]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => { setTab(k); if (k === 'try') setTryKey(tryKey + 1); }}><span><I size={14} /></span>{l}</button>)}</nav>

      {tab === 'file' && e.id === 'html' && <ExtFileTab g={g} setExt={setExt} shapeOf={(k) => setExt({ shape: k })} />}

      {tab === 'content' && e.id !== 'html' && (
        <div className="pd-bd-card">
          <p className="pd-bd-dim"><b>{e.name}:</b> {e.sub}. أفكار: {e.ideas}. المثال اللي تحت بيشتغل، غيّره لمحتواك.</p>
          {e.acts && (
            <div className="pd-bd-f"><span>أزرار الكاونتر (رقم 1 و2 و3 بالأجوبة)</span>
              <div className="pd-bd-row">{g.acts.map((a, k) => <input key={k} className="t" value={a} onChange={(ev) => up({ acts: g.acts.map((x, j) => (j === k ? ev.target.value : x)) })} placeholder={`زر ${k + 1}`} />)}</div>
            </div>
          )}
          {e.fields.map(([k, label, help, rows]) => (
            <label key={k} className="pd-bd-f">{label}<small>{help}{k === 'items' && A.why ? `. الشرح: ${e.whyHelp}` : ''}</small>
              {rows > 1 ? <textarea rows={rows} dir="auto" value={g.text[k] || ''} onChange={(ev) => upText(k, ev.target.value)} /> : <input dir="auto" value={g.text[k] || ''} onChange={(ev) => upText(k, ev.target.value)} />}
            </label>
          ))}
          <p className={`pd-bd-msg ${n >= e.min ? 'ok' : 'bad'}`}>{n} {e.minName} جاهزين{bad > 0 ? ` · ${bad} سطر مش مقروء (شيك على «|» والأرقام)` : ''}</p>
          <button type="button" className="pd-bd-ghost sm" onClick={() => window.confirm('ترجّع المثال وتمسح اللي كتبته؟') && up({ text: { ...e.example } })}><RotateCcw size={14} /> رجّع المثال</button>
          {A.pic && <>
            <h3 className="pd-ge-h"><ImagePlus size={16} /> صورة لكل سطر</h3>
            <p className="pd-bd-dim">{e.picHelp}. الصورة بتنربط بأول كلمة بالسطر، فإذا غيّرتها بتنشال صورتها.</p>
            {picKeys(g).map((k) => <PicField key={k} label={k} value={(g.pics || {})[k] || ''} max={360} onChange={(u) => setPic(k, u)} />)}
            {sizeLine}
          </>}
        </div>
      )}

      {tab === 'set' && (
        <div className="pd-bd-card">
          <label className="pd-bd-f">{{ counter: 'ثواني لكل مريض', sort: 'مدة الجولة كلها (ثواني)', detective: 'ثواني قبل كل قرينة جديدة', lab: 'ثواني لكل تحضير', journey: 'ثواني لكل محطة', duel: 'ثواني لكل سؤال' }[e.id]}
            <input type="number" min="3" max="600" value={g.set.time} onChange={(ev) => upSet({ time: num(ev.target.value, 3, 600) })} /></label>
          {e.id !== 'duel' && <label className="pd-bd-f">المحاولات (القلوب)<input type="number" min="1" max="10" value={g.set.lives} onChange={(ev) => upSet({ lives: num(ev.target.value, 1, 10) })} /></label>}
          <label className="pd-bd-f">نقاط الجواب الصح<input type="number" min="1" max="100" value={g.set.pts} onChange={(ev) => upSet({ pts: num(ev.target.value, 1, 100) })} /></label>
          <div className="pd-bd-f"><span>الصعوبة {e.id === 'sort' ? '(سرعة النزول)' : e.id === 'duel' ? '(سرعة البطة ودقّتها)' : ''}</span><div className="pd-bd-seg">{LEVELS.map(([k, l]) => <button key={k} type="button" className={g.set.level === k ? 'on' : ''} onClick={() => upSet({ level: k })}>{l}</button>)}</div></div>
          {e.id === 'duel' && <>
            <div className="pd-bd-f"><span>ضد مين؟</span><div className="pd-bd-seg">{[['duck', 'ضد البطة'], ['two', 'لاعبين على نفس الجهاز']].map(([k, l]) => <button key={k} type="button" className={(g.set.mode || 'duck') === k ? 'on' : ''} onClick={() => upSet({ mode: k })}>{l}</button>)}</div></div>
            <label className="pd-bd-f">عدد الأسئلة بالجولة<input type="number" min="3" max="50" value={g.set.rounds || 10} onChange={(ev) => upSet({ rounds: num(ev.target.value, 3, 50) })} /></label>
          </>}
        </div>
      )}

      {tab === 'look' && (
        <div className="pd-bd-card">
          <label className="pd-bd-f">{M.chal ? 'اسم التحدي' : 'اسم اللعبة'}<input value={g.title} onChange={(ev) => up({ title: ev.target.value })} placeholder={M.chal ? 'مثلاً: مضادات التخثر' : mode === 'xg' ? 'مثلاً: رتّب مراحل التسمم' : e.ideas.split(' · ')[0]} /></label>
          <label className="pd-bd-f">بالإنجليزي<input dir="ltr" value={g.en} onChange={(ev) => up({ en: ev.target.value })} placeholder={M.chal ? 'Challenge name' : 'Game name'} /></label>
          <label className="pd-bd-f">سطر تحت الاسم بالكرت<input value={g.sub} onChange={(ev) => up({ sub: ev.target.value })} placeholder={M.chal ? 'مثلاً: الوارفارين والهيبارين، شرح وأسئلة' : e.id === 'html' ? 'سطر قصير عن اللعبة' : e.sub} /></label>
          <ShareBox c={g} up={up} kind={M.chal ? 'تحدي' : 'لعبة'} />
          <div className="pd-bd-f"><span>الأيقونة</span>
            <button type="button" className="pd-bd-icon" onClick={() => setPick(!pick)}><TwIcon e={g.icon} size={24} /><small>{iconName(g.icon) || ''}</small></button>
            {pick && <div className="pd-bd-icons">{ICON_CHOICES.map((x) => <button key={x} type="button" title={iconName(x)} className={x === g.icon ? 'on' : ''} onClick={() => { up({ icon: x }); setPick(false); }}><TwIcon e={x} size={20} /></button>)}</div>}
          </div>
          <div className="pd-bd-f"><span>اللون</span><div className="pd-ge-colors">
            {COLORS.map(([k, c]) => <button key={k} type="button" aria-label={k} className={!L.hex && L.c === k ? 'on' : ''} style={{ background: c }} onClick={() => upLook({ c: k, hex: '' })} />)}
            <label className={`pd-ge-own ${L.hex ? 'on' : ''}`} title="لون من عندك" style={L.hex ? { background: L.hex } : undefined}>+<input type="color" value={L.hex || '#34d399'} onChange={(ev) => HEX_RE.test(ev.target.value) && upLook({ hex: ev.target.value })} /></label>
          </div></div>
          {e.id === 'html' && mode !== 'games' && <div className="pd-bd-f"><span>{M.chal ? 'بأي سنة بيطلع كرته؟' : 'وين بتطلع؟'}</span>
            {M.places.length > 1 && <div className="pd-bd-seg wrap">{PLACES.filter(([k]) => M.places.includes(k)).map(([k, l]) => <button key={k} type="button" className={place === k ? 'on' : ''} onClick={() => up({ grp: k })}>{l.replace('تحدي كامل: ', '')}</button>)}</div>}
            {place === 'pgx' && <label className="pd-bd-f">أي تحدي؟<small>بيطلع بتبويباته زر «ألعاب +» فيه هاللعبة</small>
              <select value={g.for || ''} onChange={(ev) => up({ for: ev.target.value })}>
                <option value="">اختار التحدي…</option>
                {XG_TARGETS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                {builtChs.map((m) => <option key={m.slug} value={'cc-' + m.slug}>{m.title} (من المطورين)</option>)}
              </select></label>}
            {/^pgy/.test(place) && <small>بيطلع كرت بهالسنة بصفحة التحديات. الأحسن تبني التحدي بـ«برومبت التحدي» وترفعه من «ارفع تحدي من برّا الموقع».</small>}
          </div>}
          {e.id === 'html' && <div className="pd-bd-f"><span>لوحة المتصدرين</span><small>{M.chal ? 'أحسن 10 بالتحدي، من النتيجة اللي بيبعتها التحدي بـ pd.end()' : 'أحسن 10 باللعبة، من النتيجة اللي بتبعتها اللعبة بـ pd.end()'}</small>
            <button type="button" className={`pd-bd-switch ${A.board ? 'on' : ''}`} aria-pressed={A.board} onClick={() => upAdd({ board: !A.board })}>{A.board ? 'شغّالة' : 'مطفية'}</button></div>}
          {e.id !== 'html' && <>
          <div className="pd-bd-f"><span>الثيم</span><div className="pd-ge-themes">
            {THEMES.map(([k, l]) => <button key={k} type="button" className={`th-${k} ${L.theme === k ? 'on' : ''}`} onClick={() => upLook({ theme: k })}><i /><span>{l}</span></button>)}
          </div></div>
          <div className="pd-bd-f"><span>صورة الخلفية</span><PicField value={L.bg} max={1100} onChange={(u) => upLook({ bg: u })} />
            {L.bg && <label className="pd-bd-f">قديش الثيم بيغطّي الصورة ({L.dim}%)<input type="range" min="0" max="90" step="5" value={L.dim} onChange={(ev) => upLook({ dim: +ev.target.value })} /></label>}</div>
          <div className="pd-bd-f"><span>الشخصية</span><small>صورة بتبين بأول اللعبة وآخرها وجنب الشرح، وبـ«مواجهة» بتاخد مكان البطة</small>
            <PicField value={L.hero} max={320} onChange={(u) => upLook({ hero: u })} />
            <input value={(g.look || {}).heroName || ''} onChange={(ev) => upLook({ heroName: ev.target.value })} placeholder="اسمها (مثلاً د. سمر)" maxLength={24} /></div>
          <div className="pd-bd-f"><span>شكل الأزرار</span><div className="pd-bd-seg">{BTNS.map(([k, l]) => <button key={k} type="button" className={L.btn === k ? 'on' : ''} onClick={() => upLook({ btn: k })}>{l}</button>)}</div></div>
          <div className="pd-bd-f"><span>حجم الخط</span><div className="pd-bd-seg">{FONTS.map(([k, l]) => <button key={k} type="button" className={L.font === k ? 'on' : ''} onClick={() => upLook({ font: k })}>{l}</button>)}</div></div>
          <div className="pd-bd-row">
            <button type="button" className={`pd-bd-switch ${!L.still ? 'on' : ''}`} aria-pressed={!L.still} onClick={() => upLook({ still: !L.still })}>حركة: {L.still ? 'مطفية' : 'شغّالة'}</button>
            <button type="button" className={`pd-bd-switch ${L.sound ? 'on' : ''}`} aria-pressed={L.sound} onClick={() => upLook({ sound: !L.sound })}>أصوات: {L.sound ? 'شغّالة' : 'مطفية'}</button>
          </div>
          <h3 className="pd-ge-h"><Type size={16} /> النصوص</h3>
          <p className="pd-bd-dim">كل نص بيقراه اللاعب. اللي بتتركه فاضي بيضل متل ما هو.</p>
          {WORDS.filter(([k]) => e.id === 'duel' || !/^p[12]$/.test(k)).map(([k, l, d]) => (
            <label key={k} className="pd-bd-f">{l}{k === 'intro' ? <textarea rows={2} dir="auto" value={(g.words || {})[k] || ''} placeholder="مثلاً: إنت صيدلي المناوبة الليلة…" onChange={(ev) => upWord(k, ev.target.value)} maxLength={240} />
              : <input dir="auto" value={(g.words || {})[k] || ''} placeholder={d} onChange={(ev) => upWord(k, ev.target.value)} maxLength={60} />}</label>
          ))}
          </>}
          {sizeLine}
        </div>
      )}

      {tab === 'add' && (
        <div className="pd-bd-card">
          <p className="pd-bd-dim">إضافات بتشتغل على كل المحركات. شغّل اللي بدك ياه وجرّبه بتبويب «جرّب».</p>
          <ul className="pd-bd-games">
            {ADDONS.map(([k, name, help]) => {
              const fits = addFits(k, e.id), on = k === 'hint' ? A.hint > 0 : !!A[k];
              return (
                <li key={k} className={on ? 'on' : ''}>
                  <div className="pd-bd-grow"><b>{name}</b>
                    <p className="pd-bd-dim">{fits ? help : `ما بتمشي مع ${e.name}`}{fits && k === 'hint' && e.hint ? ` (${e.hint})` : ''}{fits && k === 'why' ? `. ${e.whyHelp}` : ''}{fits && k === 'pic' ? `. ${e.picHelp}` : ''}</p></div>
                  {k === 'hint' && fits
                    ? <label className="pd-ge-num">كم؟<input type="number" min="0" max="5" value={A.hint} onChange={(ev) => upAdd({ hint: num(ev.target.value, 0, 5) })} /></label>
                    : <button type="button" className={`pd-bd-switch ${on ? 'on' : ''}`} disabled={!fits} aria-pressed={on} onClick={() => upAdd({ [k]: !on })}>{!fits ? 'ما بتمشي' : on ? 'شغّالة' : 'مطفية'}</button>}
                </li>
              );
            })}
          </ul>
          {A.pic && <p className="pd-bd-dim">الصور بتنحط تحت المحتوى بتبويب «المحتوى».</p>}
        </div>
      )}

      {tab === 'try' && (e.id === 'html' && !(g.ext && g.ext.html)
        ? <div className="pd-bd-card"><p className="pd-bd-dim">{M.chal ? 'ارفع ملف التحدي بتبويب «الملف» أول، وبعدين جرّبه هون.' : 'ارفع ملف اللعبة بتبويب «الملف» أول، وبعدين جرّبها هون.'}</p></div>
        : <div className="pd-bd-view"><GameEngine key={tryKey} game={g} preview /></div>)}

      {probs.length > 0 && tab !== 'try' && <div className="pd-bd-card pd-np-probs"><b><CircleAlert size={15} /> قبل النشر</b><ul>{probs.map((p) => <li key={p}>{p}</li>)}</ul></div>}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}{msg[0] === 'ok' && g.slug && <> <Link to={linkOf(g)}>{linkOf(g)} <ExternalLink size={12} /></Link></>}</p>}
      <div className="pd-bd-bar">
        <button type="button" className="pd-bd-go" disabled={busy || !g.title.trim()} onClick={() => run(save, (x) => (x && x.onTrial ? 'انحفظت المسودة ✓ وتحدّث التجريب على الموقع' : 'انحفظت المسودة ✓'))}><Save size={16} /> احفظ مسودة</button>
        {admin && <button type="button" className="pd-bd-go pub" disabled={busy || probs.length > 0} title={probs.length ? 'صلّح اللي تحت «قبل النشر» أول' : ''}
          onClick={() => run(async () => { const x = await save(); await publishChallenge(x.slug); setMine(await listChallenges()); }, place === 'pgx' ? 'انتشرت ✓ بتبين بزر «ألعاب +» جوّا التحدي' : /^pgy/.test(place) ? 'انتشر ✓ بيبين كرت بصفحة التحديات' : 'انتشرت ✓ بتبين كرت بقسم الألعاب')}><Send size={16} /> انشر</button>}
        <DraftHistory slug={g.slug} disabled={busy} onPick={(ch, r) => { setG({ ...newGame(ch.engine), ...ch }); setMsg(['ok', `رجعت نسخة ${new Date(r.at).toLocaleString('ar-EG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}. جرّبها، وإذا عجبتك اكبس «احفظ مسودة».`]); }} />
        {/* «جرّب على الموقع» (owner, 2026-12-19): any developer, the draft in its real place for developers only */}
        <button type="button" className="pd-bd-ghost" disabled={busy || probs.length > 0} title={probs.length ? 'صلّح اللي تحت «قبل النشر» أول' : 'بتبين بمكانها بالموقع للمطورين بس'}
          onClick={() => run(async () => { const x = await save(); await trialChallenge(x.slug); setMine(await listChallenges()); }, 'انحطّت للتجريب ✓ بتبين بمكانها للمطورين بس، والطلاب ما بيشوفوها')}><FlaskConical size={16} /> {g.slug && mine && (mine.trial || []).some((m) => m.slug === g.slug) ? 'حدّث التجريب' : 'جرّب على الموقع'}</button>
        {g.slug && mine && (mine.trial || []).some((m) => m.slug === g.slug) && <button type="button" className="pd-bd-ghost" disabled={busy} onClick={() => run(async () => { await untrialChallenge(g.slug); setMine(await listChallenges()); }, 'انسحبت من التجريب.')}><EyeOff size={15} /> اسحبها من التجريب</button>}
        {/* «احذفها من الموقع» inside the editor too (owner, 2026-12-18: «ضايل تسوي خيار ازالة للصفحة بعد النشر، أو تحدي بعد النشر»): published ones only */}
        {admin && g.slug && mine && mine.live.some((m) => m.slug === g.slug) && <button type="button" className="pd-bd-ghost pd-bd-del" disabled={busy} onClick={() => drop(g)}><Trash2 size={15} /> احذفها من الموقع</button>}
        <span className="pd-bd-dim">{probs.length ? `${probs.length} شغلة قبل النشر` : M.chal ? 'جاهز' : 'جاهزة'}</span>
      </div>
    </div>
  );
}
