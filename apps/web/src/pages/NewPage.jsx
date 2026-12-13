import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { Trash2, ChevronUp, ChevronDown, Plus, Save, Send, Eye, Pencil, Gamepad2, LayoutTemplate, FilePlus2, X, Atom, ExternalLink, CircleAlert } from 'lucide-react';
import { useTw, TwIcon } from '@/lib/tweaks';
import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { listChallenges, getChallenge, saveChallenge, publishChallenge } from '@/lib/devchal';
import { slugOf, hash } from '@/lib/builder/rules';
import { PG_GROUPS, isPage, NOTE_KINDS, SCENES, SCENE_ORGANS, GAME_FORMS, emptyRow, gameItems, BLOCKS, emptyQ, blockOf, TEMPLATES, emptyPage, fromTemplate, asChallenge, molsByName, problemsOf } from '@/lib/builder/pages';
import CustomPage from '@/components/CustomPage';
import GamesPicker from '@/components/GamesPicker';

/* «أضف شي جديد» (owner, 2026-12-13): /dev/new, for developers. A page of their own from a ready template or empty, out of
   blocks (lib/builder/pages.js): notes sections with a moving scene, questions, hand-made games, molecules, pictures and
   buttons. They choose where it shows (a year on /challenges, /games, or only its link), which games the site makes from
   its notes, and see it as students will. Saved as a draft like a built challenge; the owner publishes. The work in
   progress stays on this device (pd_newpage_cache). Styles: .pd-bd-* and .pd-np-* in index.css. */

const CACHE = 'pd_newpage_cache';
const ERR = { dev: 'هالحساب مش من المطورين.', admin: 'النشر لصاحب الموقع بس.', big: 'الصفحة كبيرة كثير (أكثر من 1.8 MB).', bad: 'في معلومة ناقصة (العنوان؟).' };
const errText = (e) => ERR[(e && (e.code || e.message)) || ''] || 'ما زبط، تأكد من النت وجرّب كمان مرة.';
const TABS = [['edit', 'عدّل', Pencil], ['view', 'معاينة', Eye], ['games', 'الألعاب', Gamepad2]];
const slugFor = (p) => p.slug || ('p-' + (slugOf(p.en) || hash(p.title || String(Date.now())).toLowerCase().replace(/[^a-z0-9]/g, ''))).slice(0, 40).replace(/-+$/, '');
const setAt = (a, i, v) => a.map((x, j) => (j === i ? v : x));
const move = (a, i, d) => { const j = i + d; if (j < 0 || j >= a.length) return a; const x = a.slice(); [x[i], x[j]] = [x[j], x[i]]; return x; };

/* a list of rows with add and remove (points, terms, steps, table rows) */
function Rows({ list, set, make, row, add = 'زيد سطر', min = 1 }) {
  return (
    <>
      {list.map((r, i) => (
        <div key={i} className="pd-bd-row">
          {row(r, (v) => set(setAt(list, i, v)), i)}
          {list.length > min && <button type="button" className="pd-bd-ic" aria-label="احذف السطر" onClick={() => set(list.filter((_, j) => j !== i))}><X size={15} /></button>}
        </div>
      ))}
      <button type="button" className="pd-bd-ghost sm" onClick={() => set([...list, make()])}><Plus size={14} /> {add}</button>
    </>
  );
}
const inp = (v, on, ph, ltr) => <input className="t" dir={ltr ? 'ltr' : undefined} value={v} placeholder={ph} onChange={(e) => on(e.target.value)} />;

function NoteEd({ n, set }) {
  if (n.k === 'pts') return <>{inp(n.t, (t) => set({ ...n, t }), 'عنوان صغير (اختياري)')}<Rows list={n.i} set={(i) => set({ ...n, i })} make={() => ''} row={(r, s) => inp(r, s, 'نقطة')} /></>;
  if (n.k === 'terms') return <Rows list={n.i} set={(i) => set({ ...n, i })} make={() => ['', '']} add="زيد مصطلح" row={(r, s) => <>{inp(r[0], (x) => s([x, r[1]]), 'Term', true)}{inp(r[1], (x) => s([r[0], x]), 'معناه')}</>} />;
  if (n.k === 'steps') return <Rows list={n.i} set={(i) => set({ ...n, i })} make={() => ['', '']} add="زيد خطوة" row={(r, s, i) => <><b>{i + 1}</b>{inp(r[0], (x) => s([x, r[1]]), 'الخطوة')}{inp(r[1], (x) => s([r[0], x]), 'English (اختياري)', true)}</>} />;
  if (n.k === 'vs') {
    return (
      <>
        <div className="pd-bd-row">{n.th.map((h, i) => <React.Fragment key={i}>{inp(h, (x) => set({ ...n, th: setAt(n.th, i, x) }), i ? `العمود ${i}` : 'أول خانة')}</React.Fragment>)}</div>
        <Rows list={n.rows} set={(rows) => set({ ...n, rows })} make={() => ['', '', '']} add="زيد صف" row={(r, s) => r.map((c, i) => <React.Fragment key={i}>{inp(c, (x) => s(setAt(r, i, x)), i ? '' : 'الصفة')}</React.Fragment>)} />
      </>
    );
  }
  if (n.k === 'key') return <textarea rows={2} value={n.b} placeholder="المعلومة المهمة" onChange={(e) => set({ ...n, b: e.target.value })} />;
  return null;
}

function SecEd({ b, set }) {
  return (
    <>
      <div className="pd-bd-row">{inp(b.h, (h) => set({ ...b, h }), 'عنوان القسم بالعربي')}{inp(b.en, (en) => set({ ...b, en }), 'English title', true)}</div>
      {b.blocks.map((n, i) => (
        <div key={i} className="pd-bd-blk">
          <div className="pd-bd-row"><b style={{ flex: 1 }}>{(NOTE_KINDS.find((k) => k[0] === n.k) || [])[1]}</b>
            <button type="button" className="pd-bd-ic" aria-label="لفوق" onClick={() => set({ ...b, blocks: move(b.blocks, i, -1) })}><ChevronUp size={15} /></button>
            <button type="button" className="pd-bd-ic" aria-label="احذف" onClick={() => set({ ...b, blocks: b.blocks.filter((_, j) => j !== i) })}><Trash2 size={15} /></button></div>
          <NoteEd n={n} set={(v) => set({ ...b, blocks: setAt(b.blocks, i, v) })} />
        </div>
      ))}
      <div className="pd-bd-row">{NOTE_KINDS.map(([k, l, make]) => <button key={k} type="button" className="pd-bd-ghost sm" onClick={() => set({ ...b, blocks: [...b.blocks, make()] })}><Plus size={13} /> {l}</button>)}</div>
      <div className="pd-bd-f"><span>مشهد متحرك</span><div className="pd-bd-seg">{SCENES.map(([k, l]) => <button key={k} type="button" className={b.scene === k ? 'on' : ''} onClick={() => set({ ...b, scene: k })}>{l}</button>)}</div></div>
      {b.scene && <div className="pd-bd-f"><span>العضو</span><div className="pd-bd-seg">{SCENE_ORGANS.map(([k, l]) => <button key={k} type="button" className={b.organ === k ? 'on' : ''} onClick={() => set({ ...b, organ: k })}>{l}</button>)}</div></div>}
    </>
  );
}

function QuizEd({ b, set }) {
  return (
    <>
      {inp(b.t, (t) => set({ ...b, t }), 'عنوان الأسئلة (مثلاً: اختبر حالك)')}
      {b.qs.map((q, i) => {
        const sq = (v) => set({ ...b, qs: setAt(b.qs, i, { ...q, ...v }) });
        return (
          <div key={i} className="pd-bd-blk">
            <div className="pd-bd-row"><b>{i + 1}</b>{inp(q.q, (x) => sq({ q: x }), 'السؤال')}{b.qs.length > 1 && <button type="button" className="pd-bd-ic" aria-label="احذف السؤال" onClick={() => set({ ...b, qs: b.qs.filter((_, j) => j !== i) })}><Trash2 size={15} /></button>}</div>
            {q.o.map((o, k) => (
              <div key={k} className="pd-bd-opt"><button type="button" className={q.a === k ? 'on' : ''} aria-label="هذا الجواب الصح" onClick={() => sq({ a: k })}>✓</button>{inp(o, (x) => sq({ o: setAt(q.o, k, x) }), `خيار ${k + 1}`)}</div>
            ))}
            {inp(q.e, (x) => sq({ e: x }), 'ليش هذا الجواب؟ (اختياري)')}
          </div>
        );
      })}
      <button type="button" className="pd-bd-ghost sm" onClick={() => set({ ...b, qs: [...b.qs, emptyQ()] })}><Plus size={14} /> زيد سؤال</button>
    </>
  );
}

function GameEd({ b, set }) {
  const f = GAME_FORMS[b.g], n = gameItems(b).length;
  return (
    <>
      <div className="pd-bd-f"><span>نوع اللعبة</span><div className="pd-bd-seg">{Object.entries(GAME_FORMS).map(([k, g]) => <button key={k} type="button" className={b.g === k ? 'on' : ''} onClick={() => k !== b.g && set({ ...b, g: k, rows: [emptyRow(k), emptyRow(k), emptyRow(k)] })}>{g.name}</button>)}</div></div>
      {inp(b.t, (t) => set({ ...b, t }), 'اسم اللعبة على الكرت (اختياري)')}
      <p className={`pd-bd-msg ${n >= f.min ? 'ok' : 'bad'}`}>{n} جاهز من {f.min} على الأقل</p>
      {b.rows.map((r, i) => (
        <div key={i} className="pd-bd-blk">
          <div className="pd-bd-row"><b style={{ flex: 1 }}>{i + 1}</b>{b.rows.length > 1 && <button type="button" className="pd-bd-ic" aria-label="احذف" onClick={() => set({ ...b, rows: b.rows.filter((_, j) => j !== i) })}><Trash2 size={15} /></button>}</div>
          {f.cols.map(([k, label, opt, type]) => {
            const sv = (v) => set({ ...b, rows: setAt(b.rows, i, { ...r, [k]: v }) });
            if (type === 'multi') return <div key={k} className="pd-bd-f"><span>{label}</span><div className="pd-bd-seg">{opt.map((o) => { const on = (r[k] || []).includes(o); return <button key={o} type="button" className={on ? 'on' : ''} onClick={() => sv(on ? r[k].filter((x) => x !== o) : [...(r[k] || []), o])}>{o}</button>; })}</div></div>;
            if (Array.isArray(opt)) return <div key={k} className="pd-bd-f"><span>{label}</span><div className="pd-bd-seg">{opt.map((o) => <button key={o} type="button" className={r[k] === o ? 'on' : ''} onClick={() => sv(o)}>{o}</button>)}</div></div>;
            if (opt === 'area') return <label key={k} className="pd-bd-f">{label}<textarea rows={4} value={r[k] || ''} onChange={(e) => sv(e.target.value)} /></label>;
            return <label key={k} className="pd-bd-f">{label}<input value={r[k] || ''} onChange={(e) => sv(e.target.value)} /></label>;
          })}
        </div>
      ))}
      <button type="button" className="pd-bd-ghost sm" onClick={() => set({ ...b, rows: [...b.rows, emptyRow(b.g)] })}><Plus size={14} /> زيد جولة</button>
    </>
  );
}

function MolEd({ b, set }) {
  const [say, setSay] = useState('');
  const go = async () => { setSay('…'); const mols = await molsByName(b.names, setSay).catch(() => []); set({ ...b, mols }); setSay(mols.length ? `✓ ${mols.length} جزيء` : 'ما لقيت ولا جزيء. تأكد من الأسماء بالإنجليزي ومن النت.'); };
  return (
    <>
      <label className="pd-bd-f">أسماء الأدوية بالإنجليزي (بفاصلة أو كل اسم بسطر، لحد 12)<textarea dir="ltr" rows={3} value={b.names} placeholder="aspirin, paracetamol, ibuprofen" onChange={(e) => set({ ...b, names: e.target.value })} /></label>
      <div className="pd-bd-row"><button type="button" className="pd-bd-ghost sm" disabled={say === '…' || !b.names.trim()} onClick={go}><Atom size={14} /> جيب من PubChem</button><span className="pd-bd-dim">{say || ((b.mols || []).length ? `${b.mols.length} جزيء: ${b.mols.map((m) => m.d).join('، ')}` : '')}</span></div>
    </>
  );
}

function BlockEd({ b, set }) {
  if (b.k === 'sec') return <SecEd b={b} set={set} />;
  if (b.k === 'quiz') return <QuizEd b={b} set={set} />;
  if (b.k === 'game') return <GameEd b={b} set={set} />;
  if (b.k === 'mol') return <MolEd b={b} set={set} />;
  if (b.k === 'img') return <>{inp(b.u, (u) => set({ ...b, u }), 'https://…', true)}{inp(b.cap, (cap) => set({ ...b, cap }), 'سطر تحت الصورة (اختياري)')}</>;
  if (b.k === 'link') return <div className="pd-bd-row">{inp(b.t, (t) => set({ ...b, t }), 'كلمة الزر')}{inp(b.to, (to) => set({ ...b, to }), '/games', true)}</div>;
  return null;
}

function Editor({ page, setPage }) {
  const [pick, setPick] = useState(false);
  const [adding, setAdding] = useState(false);
  const up = (p) => setPage((x) => ({ ...x, ...p }));
  const setB = (i, v) => setPage((x) => ({ ...x, blocks: setAt(x.blocks, i, v) }));
  return (
    <>
      <div className="pd-bd-card">
        <label className="pd-bd-f">عنوان الصفحة<input value={page.title} onChange={(e) => up({ title: e.target.value })} placeholder="مثلاً: مضادات التخثر بسرعة" /></label>
        <label className="pd-bd-f">بالإنجليزي<input dir="ltr" value={page.en} onChange={(e) => up({ en: e.target.value })} placeholder="Anticoagulants" /></label>
        <label className="pd-bd-f">سطر تحت العنوان (اختياري)<input value={page.sub} onChange={(e) => up({ sub: e.target.value })} /></label>
        <div className="pd-bd-f"><span>وين بتبين؟</span><div className="pd-bd-seg">{PG_GROUPS.map(([k, l]) => <button key={k} type="button" className={page.grp === k ? 'on' : ''} onClick={() => up({ grp: k })}>{l}</button>)}</div></div>
        <div className="pd-bd-f"><span>الأيقونة</span>
          <button type="button" className="pd-bd-icon" onClick={() => setPick(!pick)}><TwIcon e={page.icon} size={24} /><small>{iconName(page.icon) || ''}</small></button>
          {pick && <div className="pd-bd-icons">{ICON_CHOICES.map((e) => <button key={e} type="button" title={iconName(e)} className={e === page.icon ? 'on' : ''} onClick={() => { up({ icon: e }); setPick(false); }}><TwIcon e={e} size={20} /></button>)}</div>}
        </div>
      </div>
      {page.blocks.map((b, i) => (
        <div key={b.id} className="pd-bd-card pd-np-blk">
          <div className="pd-bd-row">
            <b style={{ flex: 1 }}>{i + 1}. {(BLOCKS.find((x) => x[0] === b.k) || [])[1]}</b>
            <button type="button" className="pd-bd-ic" aria-label="لفوق" onClick={() => setPage((x) => ({ ...x, blocks: move(x.blocks, i, -1) }))}><ChevronUp size={16} /></button>
            <button type="button" className="pd-bd-ic" aria-label="لتحت" onClick={() => setPage((x) => ({ ...x, blocks: move(x.blocks, i, 1) }))}><ChevronDown size={16} /></button>
            <button type="button" className="pd-bd-ic" aria-label="احذف البلوك" onClick={() => window.confirm('تحذف هالبلوك؟') && setPage((x) => ({ ...x, blocks: x.blocks.filter((_, j) => j !== i) }))}><Trash2 size={16} /></button>
          </div>
          <BlockEd b={b} set={(v) => setB(i, v)} />
        </div>
      ))}
      {!adding && <button type="button" className="pd-bd-go" onClick={() => setAdding(true)}><Plus size={16} /> زيد بلوك</button>}
      {adding && (
        <div className="pd-np-tpls">
          {BLOCKS.map(([k, name, sub]) => <button key={k} type="button" onClick={() => { setPage((x) => ({ ...x, blocks: [...x.blocks, blockOf(k)] })); setAdding(false); }}><b>{name}</b><small>{sub}</small></button>)}
          <button type="button" onClick={() => setAdding(false)}><b>إلغاء</b></button>
        </div>
      )}
    </>
  );
}

export default function NewPage() {
  const { dev, admin } = useTw();
  const [page, setPage] = useState(() => { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch { return null; } });
  const [tab, setTab] = useState('edit');
  const [mine, setMine] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { try { if (page) localStorage.setItem(CACHE, JSON.stringify(page)); else localStorage.removeItem(CACHE); } catch { /* full */ } }, [page]);
  useEffect(() => { if (dev) listChallenges().then(setMine).catch(() => setMine({ live: [], draft: [] })); }, [dev]);
  const probs = useMemo(() => (page ? problemsOf(page) : []), [page]);
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { await fn(); if (ok) setMsg(['ok', ok]); } catch (e) { setMsg(['bad', errText(e)]); } setBusy(false); };
  const open = (slug, draft) => run(async () => { const j = await getChallenge(slug, draft); setPage({ ...emptyPage(), ...j.ch }); setTab('edit'); });
  // /dev/new?slug=x(&draft=1): straight to one page (from «لوحة المطورين»)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), s = q.get('slug');
    if (dev && s && (!page || page.slug !== s)) open(s, q.get('draft') === '1');
  }, [dev]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!dev) return <Navigate to="/" replace />;

  /* ---------- start: a template, an empty page, or one of the pages already made ---------- */
  if (!page) {
    const pages = (l) => (l || []).filter(isPage);
    return (
      <div className="pd-bd" dir="rtl">
        <Helmet><title>أضف شي جديد | PharmaDuck</title></Helmet>
        <h1>أضف شي جديد</h1>
        <p className="pd-bd-dim">صفحة جديدة مش موجودة بالموقع: إنت بتبنيها من بلوكات (شرح، مشهد متحرك، أسئلة، لعبة، جزيئات 3D، صورة، زر)، وبتختار وين تبين.</p>
        <h2><LayoutTemplate size={18} /> من قالب جاهز</h2>
        <div className="pd-np-tpls">{TEMPLATES.map((t) => <button key={t.id} type="button" onClick={() => setPage(fromTemplate(t.id))}><b>{t.name}</b><small>{t.sub}</small></button>)}</div>
        <button type="button" className="pd-bd-go" onClick={() => setPage(emptyPage())}><FilePlus2 size={16} /> صفحة فاضية</button>
        {mine === null && <p className="pd-bd-dim">لحظة…</p>}
        {mine && pages(mine.draft).length > 0 && <><h2>مسودات</h2><ul className="pd-bd-list">{pages(mine.draft).map((m) => <li key={'d' + m.slug}><button type="button" onClick={() => open(m.slug, true)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · {m.by}</small></span></button></li>)}</ul></>}
        {mine && pages(mine.live).length > 0 && <><h2>منشورة</h2><ul className="pd-bd-list">{pages(mine.live).map((m) => <li key={'l' + m.slug}><button type="button" onClick={() => open(m.slug, false)}><TwIcon e={m.icon} size={20} /><span>{m.title}<small>{m.en} · /c/{m.slug}</small></span></button></li>)}</ul></>}
        {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
      </div>
    );
  }

  const gamesCh = asChallenge(page);
  const setGames = (f) => setPage((p) => { const c = typeof f === 'function' ? f(asChallenge(p)) : f; return { ...p, games: c.games || p.games }; });
  const handmade = page.blocks.filter((b) => b.k === 'game');
  const save = async () => { const p = { ...page, slug: slugFor(page) }; await saveChallenge(p); setPage(p); return p; };
  const where = page.grp === 'pgg' ? 'بصفحة الألعاب' : page.grp === 'pgl' ? 'على رابطها بس' : 'بالتحديات';
  return (
    <div className="pd-bd" dir="rtl">
      <Helmet><title>{(page.title || 'صفحة جديدة') + ' | أضف شي جديد'}</title></Helmet>
      <div className="pd-bd-head">
        <button type="button" className="pd-bd-ghost" onClick={() => window.confirm('ترجع للقائمة؟ الشغل بيضل محفوظ بس إذا حفظته مسودة.') && setPage(null)}>← رجوع</button>
        <b>{page.title || 'صفحة جديدة'}</b>
      </div>
      <nav className="pd-bd-steps">{TABS.map(([k, l, Ic]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><span><Ic size={14} /></span>{l}</button>)}</nav>
      {tab === 'edit' && <Editor page={page} setPage={setPage} />}
      {tab === 'view' && (page.blocks.length ? <div className="pd-bd-view"><CustomPage page={page} preview loadNotes={window.pdLoadNotes} /></div> : <p className="pd-bd-dim">الصفحة فاضية. زيد بلوك أول.</p>)}
      {tab === 'games' && (
        <>
          <div className="pd-bd-card">
            <h3><Gamepad2 size={17} /> ألعابك</h3>
            {handmade.length ? <ul className="pd-np-gl">{handmade.map((b) => { const f = GAME_FORMS[b.g], n = gameItems(b).length; return <li key={b.id}><b>{b.t || f.name}</b> <small>{f.name} · {n} جولة{n < f.min ? ` (بدها ${f.min})` : ''}</small></li>; })}</ul> : <p className="pd-bd-dim">ما في ولا لعبة كتبتها إنت. زيد بلوك «لعبة» من «عدّل».</p>}
          </div>
          <GamesPicker ch={gamesCh} setCh={setGames} mol={false} intro="وهاي الألعاب اللي الموقع بيعملها لحاله من الشرح اللي بالصفحة، على نفس قوانين التحديات. شيل اللعبة أو الجولة اللي ما بدك إياها." />
        </>
      )}
      {probs.length > 0 && tab !== 'games' && <div className="pd-bd-card pd-np-probs"><b><CircleAlert size={15} /> قبل النشر</b><ul>{probs.map((p) => <li key={p}>{p}</li>)}</ul></div>}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}{msg[0] === 'ok' && page.slug && <> <Link to={`/c/${page.slug}`}>/c/{page.slug} <ExternalLink size={12} /></Link></>}</p>}
      <div className="pd-bd-bar">
        <button type="button" className="pd-bd-go" disabled={busy || !page.title.trim()} onClick={() => run(save, 'انحفظت المسودة ✓ بيشوفها المطورين، وصاحب الموقع بينشرها.')}><Save size={16} /> احفظ مسودة</button>
        {admin && <button type="button" className="pd-bd-go pub" disabled={busy || probs.length > 0} title={probs.length ? 'صلّح اللي تحت «قبل النشر» أول' : ''}
          onClick={() => run(async () => { const p = await save(); await publishChallenge(p.slug); }, `انتشرت ✓ بتبين ${where}`)}><Send size={16} /> انشر</button>}
        <span className="pd-bd-dim">{probs.length ? `${probs.length} شغلة قبل النشر` : 'جاهزة'}</span>
      </div>
    </div>
  );
}
