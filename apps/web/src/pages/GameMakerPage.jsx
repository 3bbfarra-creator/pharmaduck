import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { Save, Send, Eye, Pencil, SlidersHorizontal, Palette, Gamepad2, CircleAlert, ExternalLink, Store, Timer, Search, FlaskConical, Route, Swords, RotateCcw } from 'lucide-react';
import { useTw, TwIcon } from '@/lib/tweaks';
import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { listChallenges, getChallenge, saveChallenge, publishChallenge } from '@/lib/devchal';
import { slugOf, hash } from '@/lib/builder/rules';
import { ENGINES, engineOf, newGame, problemsOf, roundsOf, badLines, isGame, COLORS, LEVELS } from '@/lib/builder/engines';
import GameEngine from '@/components/GameEngine';

/* «صانع الألعاب» (owner, 2026-12-13): /dev/games. A developer picks one of the six engines (lib/builder/engines.js),
   writes its content, sets time, level, points and look, tries it, and saves a draft; the owner publishes it as a card
   on /games (grp 'pgg', played at /c/<slug> by components/GameEngine.jsx). No code is uploaded. While it is still being
   built, only the owner opens it; other developers see «قيد التطوير». The work in progress stays on this device. */

const CACHE = 'pd_gamemaker_cache';
const ICONS = { Store, Timer, Search, FlaskConical, Route, Swords };
const ERR = { dev: 'هالحساب مش من المطورين.', admin: 'النشر لصاحب الموقع بس.', big: 'اللعبة كبيرة كثير (أكثر من 1.8 MB).', bad: 'في معلومة ناقصة (الاسم؟).' };
const errText = (e) => ERR[(e && (e.code || e.message)) || ''] || 'ما زبط، تأكد من النت وجرّب كمان مرة.';
const TABS = [['content', 'المحتوى', Pencil], ['set', 'الإعدادات', SlidersHorizontal], ['look', 'الشكل', Palette], ['try', 'جرّب', Eye]];
const slugFor = (g) => g.slug || ('g-' + (slugOf(g.en) || hash(g.title || String(Date.now())).toLowerCase().replace(/[^a-z0-9]/g, ''))).slice(0, 40).replace(/-+$/, '');
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));

function Soon() {
  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>صانع الألعاب | PharmaDuck</title></Helmet>
      <div className="pd-bd-card pd-bd-soon">
        <Gamepad2 size={40} strokeWidth={1.6} />
        <h1>صانع الألعاب</h1>
        <p>هالأداة لسا قيد التطوير. قريباً بتقدر تعمل فيها ألعاب جديدة لقسم الألعاب من محرّكات جاهزة.</p>
        <Link to="/dev" className="pd-bd-ghost">ارجع للوحة المطورين</Link>
      </div>
    </div>
  );
}

export default function GameMakerPage() {
  const { dev, admin } = useTw();
  const [g, setG] = useState(() => { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch { return null; } });
  const [tab, setTab] = useState('content');
  const [mine, setMine] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState(false);
  const [tryKey, setTryKey] = useState(0);
  useEffect(() => { try { if (g) localStorage.setItem(CACHE, JSON.stringify(g)); else localStorage.removeItem(CACHE); } catch { /* full */ } }, [g]);
  useEffect(() => { if (dev && admin) listChallenges().then(setMine).catch(() => setMine({ live: [], draft: [] })); }, [dev, admin]);
  const probs = useMemo(() => (g ? problemsOf(g) : []), [g]);
  if (!dev) return <Navigate to="/" replace />;
  if (!admin) return <Soon />;
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { await fn(); if (ok) setMsg(['ok', ok]); } catch (e) { setMsg(['bad', errText(e)]); } setBusy(false); };
  const open = (slug, draft) => run(async () => { const j = await getChallenge(slug, draft); setG({ ...newGame(j.ch.engine), ...j.ch }); setTab('content'); });
  const up = (p) => setG((x) => ({ ...x, ...p }));
  const upSet = (p) => setG((x) => ({ ...x, set: { ...x.set, ...p } }));
  const upText = (k, v) => setG((x) => ({ ...x, text: { ...x.text, [k]: v } }));

  /* ---------- start: pick an engine, or open a game already made ---------- */
  if (!g) {
    const games = (l) => (l || []).filter(isGame);
    return (
      <div className="pd-bd" dir="rtl">
        <Helmet><title>صانع الألعاب | PharmaDuck</title></Helmet>
        <h1>صانع الألعاب</h1>
        <p className="pd-bd-dim">اختار محرّك، اكتب المحتوى، وحدد الوقت والصعوبة والنقاط والشكل. كل محرّك بيطلع منه ألعاب كثير بس بتغيير المحتوى. اللعبة المنشورة بتطلع كرت بقسم الألعاب.</p>
        <div className="pd-ge-engines">
          {ENGINES.map((e) => { const Ic = ICONS[e.icon]; return (
            <button key={e.id} type="button" onClick={() => { setG(newGame(e.id)); setTab('content'); }}>
              <span className="ic"><Ic size={22} /></span><b>{e.name}</b><small>{e.sub}</small><em>{e.ideas}</em>
            </button>
          ); })}
        </div>
        {mine === null && <p className="pd-bd-dim">لحظة…</p>}
        {mine && games(mine.draft).length > 0 && <><h2>مسودات</h2><ul className="pd-bd-list">{games(mine.draft).map((m) => <li key={'d' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {m.by}</small></span></button></li>)}</ul></>}
        {mine && games(mine.live).length > 0 && <><h2>منشورة</h2><ul className="pd-bd-list">{games(mine.live).map((m) => <li key={'l' + m.slug}><button type="button" onClick={() => open(m.slug, false)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · /c/{m.slug}</small></span></button></li>)}</ul></>}
        {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
      </div>
    );
  }

  const e = engineOf(g.engine), Ic = ICONS[e.icon];
  const n = roundsOf(g).length, bad = badLines(g);
  const save = async () => { const x = { ...g, slug: slugFor(g), grp: 'pgg', kind: 'game' }; await saveChallenge(x); setG(x); return x; };
  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>{(g.title || e.name) + ' | صانع الألعاب'}</title></Helmet>
      <div className="pd-bd-head">
        <button type="button" className="pd-bd-ghost" onClick={() => window.confirm('ترجع للقائمة؟ الشغل بيضل محفوظ بس إذا حفظته مسودة.') && setG(null)}>← رجوع</button>
        <b><Ic size={16} /> {g.title || e.name}</b>
      </div>
      <nav className="pd-bd-steps">{TABS.map(([k, l, I]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => { setTab(k); if (k === 'try') setTryKey(tryKey + 1); }}><span><I size={14} /></span>{l}</button>)}</nav>

      {tab === 'content' && (
        <div className="pd-bd-card">
          <p className="pd-bd-dim"><b>{e.name}:</b> {e.sub}. أفكار: {e.ideas}. المثال اللي تحت بيشتغل، غيّره لمحتواك.</p>
          {e.acts && (
            <div className="pd-bd-f"><span>أزرار الكاونتر (رقم 1 و2 و3 بالأجوبة)</span>
              <div className="pd-bd-row">{g.acts.map((a, k) => <input key={k} className="t" value={a} onChange={(ev) => up({ acts: g.acts.map((x, j) => (j === k ? ev.target.value : x)) })} placeholder={`زر ${k + 1}`} />)}</div>
            </div>
          )}
          {e.fields.map(([k, label, help, rows]) => (
            <label key={k} className="pd-bd-f">{label}<small>{help}</small>
              {rows > 1 ? <textarea rows={rows} dir="auto" value={g.text[k] || ''} onChange={(ev) => upText(k, ev.target.value)} /> : <input dir="auto" value={g.text[k] || ''} onChange={(ev) => upText(k, ev.target.value)} />}
            </label>
          ))}
          <p className={`pd-bd-msg ${n >= e.min ? 'ok' : 'bad'}`}>{n} {e.minName} جاهزين{bad > 0 ? ` · ${bad} سطر مش مقروء (شيك على «|» والأرقام)` : ''}</p>
          <button type="button" className="pd-bd-ghost sm" onClick={() => window.confirm('ترجّع المثال وتمسح اللي كتبته؟') && up({ text: { ...e.example } })}><RotateCcw size={14} /> رجّع المثال</button>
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
          <label className="pd-bd-f">اسم اللعبة<input value={g.title} onChange={(ev) => up({ title: ev.target.value })} placeholder={e.ideas.split(' · ')[0]} /></label>
          <label className="pd-bd-f">بالإنجليزي<input dir="ltr" value={g.en} onChange={(ev) => up({ en: ev.target.value })} placeholder="Game name" /></label>
          <label className="pd-bd-f">سطر تحت الاسم بالكرت<input value={g.sub} onChange={(ev) => up({ sub: ev.target.value })} placeholder={e.sub} /></label>
          <div className="pd-bd-f"><span>الأيقونة</span>
            <button type="button" className="pd-bd-icon" onClick={() => setPick(!pick)}><TwIcon e={g.icon} size={24} /><small>{iconName(g.icon) || ''}</small></button>
            {pick && <div className="pd-bd-icons">{ICON_CHOICES.map((x) => <button key={x} type="button" title={iconName(x)} className={x === g.icon ? 'on' : ''} onClick={() => { up({ icon: x }); setPick(false); }}><TwIcon e={x} size={20} /></button>)}</div>}
          </div>
          <div className="pd-bd-f"><span>اللون</span><div className="pd-ge-colors">{COLORS.map(([k, c]) => <button key={k} type="button" aria-label={k} className={(g.look || {}).c === k ? 'on' : ''} style={{ background: c }} onClick={() => up({ look: { ...(g.look || {}), c: k } })} />)}</div></div>
        </div>
      )}

      {tab === 'try' && <div className="pd-bd-view"><GameEngine key={tryKey} game={g} preview /></div>}

      {probs.length > 0 && tab !== 'try' && <div className="pd-bd-card pd-np-probs"><b><CircleAlert size={15} /> قبل النشر</b><ul>{probs.map((p) => <li key={p}>{p}</li>)}</ul></div>}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}{msg[0] === 'ok' && g.slug && <> <Link to={`/c/${g.slug}`}>/c/{g.slug} <ExternalLink size={12} /></Link></>}</p>}
      <div className="pd-bd-bar">
        <button type="button" className="pd-bd-go" disabled={busy || !g.title.trim()} onClick={() => run(save, 'انحفظت المسودة ✓')}><Save size={16} /> احفظ مسودة</button>
        {admin && <button type="button" className="pd-bd-go pub" disabled={busy || probs.length > 0} title={probs.length ? 'صلّح اللي تحت «قبل النشر» أول' : ''}
          onClick={() => run(async () => { const x = await save(); await publishChallenge(x.slug); }, 'انتشرت ✓ بتبين كرت بقسم الألعاب')}><Send size={16} /> انشر</button>}
        <span className="pd-bd-dim">{probs.length ? `${probs.length} شغلة قبل النشر` : 'جاهزة'}</span>
      </div>
    </div>
  );
}
