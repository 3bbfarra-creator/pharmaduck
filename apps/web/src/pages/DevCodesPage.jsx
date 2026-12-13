import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, Navigate } from 'react-router-dom';
import { KeyRound, Type, Plus, Trash2, Eye, EyeOff, Pencil, Save, X, Users, ChevronRight } from 'lucide-react';
import { useTw, setTweak, discardTweaks, textId } from '@/lib/tweaks';
import { TEXT_DATABASE, ACHIEVEMENTS_DB } from '@/services/inventoryService.js';
import { CHARACTERS, WEAPONS, STAGES } from '@/pages/game/data/gameData.js';
import { ACTS, GAMES, RARITIES, RESERVED, codeNorm, codeKey, saveCode, codeUses, devTexts, isBuiltInText } from '@/lib/devCodes.js';

/* «الأكواد والنصوص» (owner, 2026-12-13): the developers make codes for «أن تكون صيدلياً» and Mega Duck and say what each
   gives, and add new texts to «أن تكون صيدلياً». Both are drafts until the owner presses «انشر» (lib/devCodes.js says how
   they are stored). Opened from /dev. Styles: the builder's .pd-bd-* plus .pd-dc-* in index.css. */

const ERR = { admin: 'النشر لصاحب الموقع بس.', dev: 'هالحساب مش من المطورين.', bad: 'في إشي ناقص.', net: 'ما زبط، تأكد من النت وجرّب كمان مرة.' };
const errText = (e) => ERR[(e && e.code) || 'net'] || ERR.net;
const tierLabel = (r) => (TEXT_DATABASE[r] && TEXT_DATABASE[r].label) || r;
const tierPct = (r) => (TEXT_DATABASE[r] && TEXT_DATABASE[r].percentage) || '';

// the lists a code's action can pick from
function usePicks() {
  return useMemo(() => ({
    texts: Object.entries(TEXT_DATABASE).flatMap(([r, d]) => d.texts.map((x) => ({ id: x, label: `${x} · ${tierLabel(r)}` }))),
    achs: ACHIEVEMENTS_DB.map((a) => ({ id: a.id, label: a.name })),
    chars: CHARACTERS.map((c) => ({ id: c.id, label: c.name + (c.locked ? ' (سري)' : '') })),
    weapons: WEAPONS.map((w) => ({ id: w.id, label: w.name + (w.locked ? ' (سري)' : '') })),
    stages: STAGES.map((s) => ({ id: String(s.id), label: `${s.id}. ${s.name}` })),
  }), []);
}
const actLabel = (a, game, picks) => {
  const def = (ACTS[game] || []).find((x) => x.t === a.t);
  if (!def) return a.t;
  if (def.n) return `${def.label}: ${Number(a.n || 0).toLocaleString('en-US')}`;
  if (def.pick) { const p = (picks[def.pick] || []).find((x) => x.id === String(a.id)); return `${def.label}: ${p ? p.label.split(' · ')[0] : a.id}`; }
  return def.label;
};

// every item of one kind (code: / ftx:) with where it stands: draft, live, both, or about to go
function entries(st, prefix) {
  const keys = new Set([...Object.keys(st.live || {}), ...Object.keys(st.draft || {})].filter((k) => k.startsWith(prefix)));
  return [...keys].map((k) => {
    const live = st.live[k], draft = st.draft[k];
    const cur = draft && !draft.gone ? draft : live;
    return { k, cur, live: !!live, draft: !!draft, gone: !!(draft && draft.gone) };
  }).filter((x) => x.cur);
}
const stateText = (x) => (x.gone ? 'بينشال بعد «انشر»' : x.draft ? (x.live ? 'تعديل مسودة على المنشور' : 'مسودة') : 'منشور');

export default function DevCodesPage() {
  const st = useTw();
  const [tab, setTab] = useState('codes');
  if (!st.dev) return <Navigate to="/" replace />;
  return (
    <div className="pd-bd pd-dc" dir="rtl">
      <Helmet><title>الأكواد والنصوص | PharmaDuck</title></Helmet>
      <Link className="pd-bd-ghost sm" to="/dev"><ChevronRight size={15} /> لوحة المطورين</Link>
      <h1>الأكواد والنصوص</h1>
      <p className="pd-bd-dim">كل إشي هون بينحفظ مسودة بتشوفوها إنتو بس، وبيوصل للطلاب لما صاحب الموقع يكبس «انشر» من لوحة المطورين.</p>
      <div className="pd-bd-seg" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'codes'} className={tab === 'codes' ? 'on' : ''} onClick={() => setTab('codes')}><KeyRound size={15} /> الأكواد</button>
        <button type="button" role="tab" aria-selected={tab === 'texts'} className={tab === 'texts' ? 'on' : ''} onClick={() => setTab('texts')}><Type size={15} /> نصوص «أن تكون صيدلياً»</button>
      </div>
      {tab === 'codes' ? <Codes st={st} /> : <Texts st={st} />}
    </div>
  );
}

/* ---------------- codes ---------------- */
const blank = () => ({ word: '', game: 'fun', acts: [{ t: 'clicks', n: 1000 }], msg: '', max: 0, hidden: false });

function Codes({ st }) {
  const picks = usePicks();
  const [form, setForm] = useState(null);   // null = closed, else the code being made / edited
  const [uses, setUses] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const list = entries(st, 'code:');
  useEffect(() => { codeUses().then(setUses).catch(() => {}); }, [st.live]);
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { await fn(); setMsg(['ok', ok]); return true; } catch (e) { setMsg(['bad', errText(e)]); return false; } finally { setBusy(false); } };
  const remove = (x) => run(() => (x.live ? setTweak(x.k, { reset: true }) : discardTweaks(x.k)), x.live ? 'رح ينشال بعد «انشر».' : 'انشال.');
  const toggle = (x) => run(() => setTweak(x.k, { hidden: !x.cur.hidden }), x.cur.hidden ? 'رجع شغّال (مسودة).' : 'وقف (مسودة).');

  return (
    <>
      {!form && <button type="button" className="pd-bd-go" onClick={() => { setForm(blank()); setMsg(null); }}><Plus size={17} /> اصنع كود جديد</button>}
      {form && <CodeForm init={form} picks={picks} st={st} onClose={(ok) => { setForm(null); if (ok) setMsg(['ok', 'انحفظ الكود كمسودة ✓']); }} />}
      {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}

      <h2>الأكواد اللي صنعتوها <span className="pd-dc-n">{list.length}</span></h2>
      {!list.length && <p className="pd-bd-dim">لسا ما في أكواد.</p>}
      <div className="pd-dc-list">
        {list.map((x) => {
          const d = x.cur.data || {};
          const u = uses[x.k];
          return (
            <div key={x.k} className={`pd-dc-item${x.cur.hidden ? ' off' : ''}`}>
              <div className="pd-dc-top">
                <b dir="ltr" className="pd-dc-word">{x.cur.title}</b>
                <span className={`pd-dc-tag ${d.game}`}>{GAMES[d.game] || d.game}</span>
              </div>
              <ul className="pd-dc-acts">{(d.acts || []).map((a, i) => <li key={i}>{actLabel(a, d.game, picks)}</li>)}</ul>
              <small className="pd-bd-dim">
                {stateText(x)}{x.cur.hidden ? ' · موقّف' : ''} · {d.max ? `لأول ${d.max} بس` : 'لكل واحد مرة'}
                {x.live ? <> · <Users size={12} /> أخده {u ? u.n : 0}</> : null}
                {d.msg ? <> · «{d.msg}»</> : null}
              </small>
              <div className="pd-bd-row">
                <button type="button" className="pd-bd-ghost sm" disabled={busy} onClick={() => { setMsg(null); setForm({ word: x.cur.title, game: d.game, acts: d.acts || [], msg: d.msg || '', max: d.max || 0, hidden: x.cur.hidden, edit: true }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Pencil size={14} /> عدّل</button>
                <button type="button" className="pd-bd-ghost sm" disabled={busy || x.gone} onClick={() => toggle(x)}>{x.cur.hidden ? <><Eye size={14} /> شغّله</> : <><EyeOff size={14} /> وقّفه</>}</button>
                <button type="button" className="pd-bd-ghost sm" disabled={busy || x.gone} onClick={() => { if (window.confirm(`تشيل الكود ${x.cur.title}؟`)) remove(x); }}><Trash2 size={14} /> شيله</button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="pd-bd-dim">جرّب الكود بنفس اللعبة: «أن تكون صيدلياً» بصندوق SYSTEM OVERRIDE، وMega Duck من «الخيارات». وإنت مطوّر بيشتغل معك حتى لو مسودة، وما بينحسب عليك.</p>
    </>
  );
}

function CodeForm({ init, picks, st, onClose }) {
  const [f, setF] = useState(init);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (p) => setF((o) => ({ ...o, ...p }));
  const word = codeNorm(f.word);
  const setAct = (i, p) => set({ acts: f.acts.map((a, j) => (j === i ? { ...a, ...p } : a)) });
  const defs = ACTS[f.game];

  const problem = () => {
    if (word.length < 3) return 'الكود لازم يكون 3 حروف أو أكثر.';
    if (!/^[A-Z0-9 _.-]+$/.test(word)) return 'الكود حروف إنجليزية وأرقام بس (ومسافات).';
    if ([...RESERVED.fun, ...RESERVED.mega].includes(word)) return 'هالكود موجود باللعبة من الأول، اختار غيره.';
    if (!f.acts.length) return 'زيد شو بيعطي الكود.';
    for (const a of f.acts) {
      const d = defs.find((x) => x.t === a.t);
      if (!d) return 'في سطر مش مكتمل.';
      if (d.n && !(Number(a.n) > 0)) return `اكتب الرقم لـ«${d.label}».`;
      if (d.pick && !(picks[d.pick] || []).some((x) => x.id === String(a.id || ''))) return `اختار من القائمة لـ«${d.label}».`;
    }
    return '';
  };
  const save = async () => {
    const p = problem();
    if (p) { setErr(p); return; }
    setBusy(true); setErr('');
    try {
      if (!f.edit) {   // a new code with the same word as one already made would replace it
        const k = 'code:' + await codeKey(word);
        if ((st.live[k] || st.draft[k]) && !window.confirm('في كود بنفس الكلمة. تبدّله بهاد؟')) { setBusy(false); return; }
      }
      await saveCode({ word, game: f.game, acts: f.acts, msg: f.msg, max: f.max, hidden: f.hidden });
      onClose(true);
    } catch (e) { setErr(errText(e)); setBusy(false); }
  };

  return (
    <div className="pd-bd-card pd-dc-form">
      <div className="pd-bd-head"><KeyRound size={18} /><b style={{ flex: 1 }}>{f.edit ? 'تعديل كود' : 'كود جديد'}</b><button type="button" className="pd-bd-ic" onClick={() => onClose(false)} aria-label="إغلاق"><X size={16} /></button></div>
      <label className="pd-bd-f">الكود (اللي بيكتبه الطالب)
        <input value={f.word} onChange={(e) => set({ word: e.target.value })} dir="ltr" maxLength={40} placeholder="DUCK2026" disabled={f.edit} style={{ fontFamily: 'ui-monospace,monospace', textTransform: 'uppercase', letterSpacing: '.08em' }} />
        <small>حروف كبيرة وصغيرة نفس الإشي. {f.edit ? 'لتغيير الكلمة نفسها اصنع كود جديد وشيل هاد.' : ''}</small>
      </label>
      <div className="pd-bd-f">لأي لعبة؟
        <div className="pd-bd-seg">
          {Object.entries(GAMES).map(([g, name]) => (
            <button key={g} type="button" className={f.game === g ? 'on' : ''} disabled={f.edit && f.game !== g}
              onClick={() => { if (g !== f.game) set({ game: g, acts: [{ t: ACTS[g][0].t, n: g === 'fun' ? 1000 : 5000 }] }); }}>{name}</button>
          ))}
        </div>
      </div>

      <div className="pd-bd-f">شو بيعطي؟</div>
      {f.acts.map((a, i) => {
        const d = defs.find((x) => x.t === a.t) || defs[0];
        return (
          <div key={i} className="pd-dc-act">
            <select value={a.t} onChange={(e) => { const nd = defs.find((x) => x.t === e.target.value); setAct(i, { t: e.target.value, n: nd.n ? (a.n || 1) : undefined, id: undefined }); }} aria-label="النوع">
              {defs.map((x) => <option key={x.t} value={x.t}>{x.label}</option>)}
            </select>
            {d.n && <input type="number" min={1} max={1000000000} inputMode="numeric" value={a.n || ''} onChange={(e) => setAct(i, { n: e.target.value === '' ? '' : Math.max(0, Math.floor(Number(e.target.value))) })} placeholder={d.hint} aria-label={d.hint} dir="ltr" />}
            {d.pick === 'texts' && <TextPick value={a.id || ''} onChange={(v) => setAct(i, { id: v })} list={picks.texts} />}
            {d.pick && d.pick !== 'texts' && (
              <select value={a.id || ''} onChange={(e) => setAct(i, { id: e.target.value })} aria-label={d.label}>
                <option value="">— اختار —</option>
                {picks[d.pick].map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            )}
            {f.acts.length > 1 && <button type="button" className="pd-bd-ic" onClick={() => set({ acts: f.acts.filter((_, j) => j !== i) })} aria-label="شيل السطر"><Trash2 size={15} /></button>}
          </div>
        );
      })}
      {f.acts.length < 8 && <button type="button" className="pd-bd-ghost sm" onClick={() => set({ acts: [...f.acts, { t: defs[0].t, n: defs[0].n ? 1 : undefined }] })}><Plus size={14} /> زيد إشي كمان</button>}

      <label className="pd-bd-f">مين بياخده؟
        <div className="pd-bd-seg">
          <button type="button" className={!Number(f.max) ? 'on' : ''} onClick={() => set({ max: 0 })}>كل واحد مرة</button>
          <button type="button" className={Number(f.max) ? 'on' : ''} onClick={() => set({ max: Number(f.max) || 1 })}>أول كم واحد بس</button>
        </div>
        {Number(f.max) > 0 && <input type="number" min={1} max={100000} value={f.max} onChange={(e) => set({ max: Math.max(1, Math.floor(Number(e.target.value) || 1)) })} dir="ltr" aria-label="كم واحد" />}
        <small>{Number(f.max) > 0 ? `أول ${f.max} جهاز بيكتبوه بياخدوه، وبعدها بيصير «الكود خلص».` : 'أي حدا بيكتبه بياخده مرة وحدة على جهازه.'}</small>
      </label>
      <label className="pd-bd-f">الرسالة لما يشتغل (اختياري)
        <input value={f.msg} onChange={(e) => set({ msg: e.target.value })} maxLength={140} dir="auto" placeholder="تم تفعيل الكود بنجاح!" />
      </label>
      {err && <p className="pd-bd-msg bad">{err}</p>}
      <div className="pd-bd-row">
        <button type="button" className="pd-bd-go" disabled={busy} onClick={save}><Save size={16} /> احفظ كمسودة</button>
        <button type="button" className="pd-bd-ghost" disabled={busy} onClick={() => onClose(false)}>إلغاء</button>
      </div>
    </div>
  );
}

// a text from the game, typed with suggestions (300+ texts are too many for a plain list)
function TextPick({ value, onChange, list }) {
  const ok = list.some((x) => x.id === value);
  return (
    <span className="pd-dc-tp">
      <input value={value} onChange={(e) => onChange(e.target.value)} list="pd-dc-texts" dir="auto" placeholder="اكتب أول النص واختار" aria-label="النص" style={value && !ok ? { borderColor: '#d97706' } : null} />
      <datalist id="pd-dc-texts">{list.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</datalist>
    </span>
  );
}

/* ---------------- texts ---------------- */
function Texts({ st }) {
  const [text, setText] = useState('');
  const [rarity, setRarity] = useState('Common');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const list = entries(st, 'ftx:').map((x) => ({ ...x, t: devTexts({ [x.k]: x.cur })[0] })).filter((x) => x.t);
  const run = async (fn, ok) => { setBusy(true); setMsg(null); try { await fn(); setMsg(['ok', ok]); } catch (e) { setMsg(['bad', errText(e)]); } setBusy(false); };

  const add = () => {
    const t = text.replace(/\s+/g, ' ').trim();
    if (t.length < 2) { setMsg(['bad', 'اكتب النص.']); return; }
    if (isBuiltInText(t)) { setMsg(['bad', 'هالنص موجود باللعبة من الأول.']); return; }
    const k = 'ftx:' + textId(t);
    if ((st.live[k] || st.draft[k]) && !window.confirm('هالنص مضاف من قبل. تغيّر ندرته؟')) return;
    run(async () => { await setTweak(k, { data: { text: t, rarity } }); setText(''); }, 'انضاف كمسودة ✓ (إنتو بتشوفوه باللعبة هلأ).');
  };

  return (
    <>
      <div className="pd-bd-card">
        <div className="pd-bd-head"><Type size={18} /><b>نص جديد</b></div>
        <label className="pd-bd-f">النص
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={120} dir="auto" placeholder="متل: الدكتور قال الامتحان سهل" />
        </label>
        <div className="pd-bd-f">الندرة (قديش بيطلع)
          <div className="pd-bd-seg">
            {RARITIES.map((r) => <button key={r} type="button" className={rarity === r ? 'on' : ''} onClick={() => setRarity(r)}>{tierLabel(r)} <small dir="ltr">{tierPct(r)}</small></button>)}
          </div>
        </div>
        <button type="button" className="pd-bd-go" disabled={busy} onClick={add}><Plus size={16} /> أضف النص</button>
        {msg && <p className={`pd-bd-msg ${msg[0]}`}>{msg[1]}</p>}
        <p className="pd-bd-dim">النص الجديد بيدخل بالسحب لما الطالب يقتل البطة، وبينحسب بالمجموعة: اللي جمّع كل النصوص لازم يجمّع الجديد كمان.</p>
      </div>

      <h2>النصوص اللي أضفتوها <span className="pd-dc-n">{list.length}</span></h2>
      {!list.length && <p className="pd-bd-dim">لسا ما في نصوص جديدة.</p>}
      <div className="pd-dc-list">
        {list.map((x) => (
          <div key={x.k} className={`pd-dc-item${x.t.hidden ? ' off' : ''}`}>
            <b dir="auto">{x.t.text}</b>
            <small className="pd-bd-dim">{tierLabel(x.t.rarity)} · {stateText(x)}{x.t.hidden ? ' · مطلّع من اللعبة' : ''}</small>
            <div className="pd-bd-row">
              <select value={x.t.rarity} disabled={busy || x.gone} onChange={(e) => run(() => setTweak(x.k, { data: { text: x.t.text, rarity: e.target.value } }), 'تغيّرت الندرة (مسودة).')} aria-label="الندرة">
                {RARITIES.map((r) => <option key={r} value={r}>{tierLabel(r)}</option>)}
              </select>
              <button type="button" className="pd-bd-ghost sm" disabled={busy || x.gone} onClick={() => run(() => setTweak(x.k, { hidden: !x.t.hidden }), x.t.hidden ? 'رجع للعبة (مسودة).' : 'طلع من اللعبة (مسودة).')}>{x.t.hidden ? <><Eye size={14} /> رجّعه</> : <><EyeOff size={14} /> طلّعه من اللعبة</>}</button>
              <button type="button" className="pd-bd-ghost sm" disabled={busy || x.gone} onClick={() => { if (window.confirm('تشيل النص؟')) run(() => (x.live ? setTweak(x.k, { reset: true }) : discardTweaks(x.k)), x.live ? 'رح ينشال بعد «انشر».' : 'انشال.'); }}><Trash2 size={14} /> شيله</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
